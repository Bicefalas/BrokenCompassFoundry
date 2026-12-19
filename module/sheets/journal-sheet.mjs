import { FIELDS } from "../config.mjs";
import { capitalize, rankPips } from "../helpers.mjs";

const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ItemSheetV2 } = foundry.applications.sheets;

const pad = (n) => String(n).padStart(2, "0");

/** Sheet of the travel journal item. */
export class BCJournalSheet extends HandlebarsApplicationMixin(ItemSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["brokencompass", "sheet", "journal"],
    position: { width: 820, height: "auto" },
    window: { resizable: true },
    form: { submitOnChange: true },
    actions: {
      setValue: BCJournalSheet.#onSetValue,
      toggleBool: BCJournalSheet.#onToggleBool,
    },
  };

  static PARTS = {
    body: { template: "systems/brokencompass/templates/item/journal-sheet.hbs" },
  };

  /** @override */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const system = this.document.system;
    const i18n = (key) => game.i18n.localize(key);

    const circles = (path, values) =>
      Object.keys(values).map((key) => ({ path: `${path}.${key}`, filled: values[key] }));

    context.item = this.document;
    context.system = system;
    context.editable = this.isEditable;

    context.episodes = Object.entries(system.episodes).map(([key, value], i) => ({
      key,
      value,
      label: `E${pad(i + 1)}`,
    }));

    context.clock = Object.keys(system.clock).map((key, i) => ({
      path: `system.clock.${key}`,
      filled: system.clock[key],
      angle: (i + 1) * 30,
    }));

    context.wealth = [
      ["loaded", "BC.Journal.Wealth.Loaded"],
      ["rich", "BC.Journal.Wealth.Rich"],
      ["wellOff", "BC.Journal.Wealth.WellOff"],
      ["gettingBy", "BC.Journal.Wealth.GettingBy"],
    ].map(([tier, label]) => ({
      label: i18n(label),
      bars: circles(`system.wealth.${tier}`, system.wealth[tier]),
    }));

    context.assets = Object.keys(system.assets).map((key, i) => {
      const asset = system.assets[key];
      return {
        label: `${i18n("BC.Journal.Asset")} ${i + 1}`,
        textPath: `system.assets.${key}.text`,
        text: asset.text,
        luck: circles(`system.assets.${key}.luck`, asset.luck),
        fields: FIELDS.map((field) => ({
          label: i18n(`BC.Sheet.Fields.${capitalize(field)}`),
          path: `system.assets.${key}.fields.${field}`,
          pips: rankPips(asset.fields[field]),
        })),
      };
    });

    context.vehicleLuck = circles("system.vehicle.luck", system.vehicle.luck);
    context.vehicleTraits = ["water", "land", "air"].map((trait) => ({
      path: `system.vehicle.${trait}`,
      filled: system.vehicle[trait],
      label: i18n(`BC.Journal.Vehicle.${capitalize(trait)}`),
    }));

    return context;
  }

  /** Resolve a data path to its schema field, or null when it does not exist. */
  #getField(path) {
    if (typeof path !== "string" || !path.startsWith("system.")) return null;
    return this.document.system.schema.getField(path.slice("system.".length)) ?? null;
  }

  /** Set a rating (1-3) of one of the asset fields. */
  static async #onSetValue(event, target) {
    if (!this.isEditable) return;
    const { path, value } = target.dataset;
    if (!(this.#getField(path) instanceof foundry.data.fields.NumberField)) return;
    await this.document.update({ [path]: Number(value) });
  }

  /** Toggle any checkbox-like control (clock, wealth bars, luck circles, vehicle traits). */
  static async #onToggleBool(event, target) {
    if (!this.isEditable) return;
    const { path } = target.dataset;
    if (!(this.#getField(path) instanceof foundry.data.fields.BooleanField)) return;
    await this.document.update({ [path]: !foundry.utils.getProperty(this.document, path) });
  }
}
