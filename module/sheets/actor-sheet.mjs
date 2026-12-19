import { FIELD_SKILLS, FIELD_FEELINGS, CUSTOM_FEELINGS } from "../config.mjs";
import { capitalize, rankPips } from "../helpers.mjs";

const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ActorSheetV2 } = foundry.applications.sheets;

export class BCActorSheet extends HandlebarsApplicationMixin(ActorSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["brokencompass", "sheet"],
    position: { width: 920, height: "auto" },
    window: { resizable: true },
    form: { submitOnChange: true },
    actions: {
      setValue: BCActorSheet.#onSetValue,
      toggleFeeling: BCActorSheet.#onToggleFeeling,
      setLuck: BCActorSheet.#onSetLuck,
      rollDice: BCActorSheet.#onRollDice,
      flipCoin: BCActorSheet.#onFlipCoin,
      editPortrait: BCActorSheet.#onEditPortrait,
      openJournal: BCActorSheet.#onOpenJournal,
      unequipJournal: BCActorSheet.#onUnequipJournal,
    },
  };

  static PARTS = {
    body: { template: "systems/brokencompass/templates/actor/sheet.hbs" },
  };

  /* -------------------------------------------- */
  /*  Context                                     */
  /* -------------------------------------------- */

  /** @override */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const system = this.document.system;

    context.actor = this.document;
    context.system = system;
    context.editable = this.isEditable;
    context.dice = [2, 3, 4, 5, 6, 7, 8, 9];
    context.luck = Array.from({ length: system.luck.maxPoints }, (_, i) => ({
      value: i + 1,
      checked: i + 1 <= system.luck.points,
    }));
    context.fieldGroups = this.#getFieldsAndSkills();
    context.feelingGroups = this.#getFeelings();
    context.customFeelings = this.#getCustomFeelings();
    context.journal = await this.#getJournal();
    return context;
  }

  /** Resolve the equipped travel journal (stored as an Item UUID). */
  async #getJournal() {
    const uuid = this.document.system.journal;
    if (!uuid) return null;
    const item = await fromUuid(uuid).catch(() => null);
    if (!item) {
      return { missing: true, name: game.i18n.localize("BC.Sheet.Journal.Missing"), img: "icons/svg/hazard.svg" };
    }
    return { missing: false, name: item.name, img: item.img };
  }

  #getFieldsAndSkills() {
    const { fields, skills } = this.document.system;
    return FIELD_SKILLS.map((field) => ({
      name: field.name,
      label: game.i18n.localize(`BC.Sheet.Fields.${capitalize(field.name)}`),
      path: `system.fields.${field.name}`,
      pips: rankPips(fields[field.name]),
      skills: field.skills.map((skill) => ({
        name: skill,
        label: game.i18n.localize(`BC.Sheet.Skills.${capitalize(skill)}`),
        path: `system.skills.${skill}`,
        pips: rankPips(skills[skill]),
      })),
    }));
  }

  #getCustomFeelings() {
    const { customFeelings } = this.document.system;
    const describe = (key) => ({
      name: customFeelings[key].name,
      active: customFeelings[key].active,
      namePath: `system.customFeelings.${key}.name`,
      activePath: `system.customFeelings.${key}.active`,
    });
    return CUSTOM_FEELINGS.map((row) => ({ left: describe(row.left), right: describe(row.right) }));
  }

  #getFeelings() {
    const { feelings } = this.document.system;
    const describe = (state) => ({
      path: `system.feelings.${state}`,
      value: feelings[state],
      name: game.i18n.localize(`BC.Sheet.Feelings.${capitalize(state)}`),
    });
    return FIELD_FEELINGS.map((f) => ({
      field: game.i18n.localize(`BC.Sheet.Fields.${capitalize(f.name)}`),
      good: describe(f.states[0]),
      bad: describe(f.states[1]),
    }));
  }

  /* -------------------------------------------- */
  /*  Actions                                     */
  /* -------------------------------------------- */

  /** Set a field or skill rating (1-3). */
  static async #onSetValue(event, target) {
    if (!this.isEditable) return;
    const { path, value } = target.dataset;
    if (!/^system\.(fields|skills)\.\w+$/.test(path)) return;
    await this.document.update({ [path]: Number(value) });
  }

  /** Toggle a feeling on or off. */
  static async #onToggleFeeling(event, target) {
    if (!this.isEditable) return;
    const { path } = target.dataset;
    if (!/^system\.(feelings\.\w+|customFeelings\.\w+\.active)$/.test(path)) return;
    const current = foundry.utils.getProperty(this.document, path);
    await this.document.update({ [path]: !current });
  }

  /** Luck checkbox: set points; clicking the first box while at 1 resets to 0. */
  static async #onSetLuck(event, target) {
    // Keep the checkbox state controlled by the data, not by the click.
    event.preventDefault();
    if (!this.isEditable) return;
    const value = Number(target.dataset.value);
    const current = this.document.system.luck.points;
    await this.document.update({ "system.luck.points": value === 1 && current === 1 ? 0 : value });
  }

  static async #onRollDice(event, target) {
    await this.document.rollDice(Number(target.dataset.dice));
  }

  static async #onFlipCoin() {
    await this.document.flipCoin();
  }

  static async #onEditPortrait() {
    if (!this.isEditable) return;
    const picker = new foundry.applications.apps.FilePicker.implementation({
      type: "image",
      current: this.document.img,
      callback: (path) => this.document.update({ img: path }),
    });
    await picker.browse();
  }

  static async #onOpenJournal() {
    const item = await fromUuid(this.document.system.journal).catch(() => null);
    if (!item) return ui.notifications.warn(game.i18n.localize("BC.Sheet.Journal.Missing"));
    item.sheet.render({ force: true });
  }

  static async #onUnequipJournal() {
    if (!this.isEditable) return;
    await this.document.update({ "system.journal": "" });
  }

  /* -------------------------------------------- */
  /*  Drag & drop: equip a travel journal         */
  /* -------------------------------------------- */

  /** @override */
  async _onRender(context, options) {
    await super._onRender(context, options);

    const zone = this.element.querySelector("[data-journal-drop]");
    if (!zone) return;
    zone.addEventListener("dragover", (event) => {
      event.preventDefault();
      zone.classList.add("is-over");
    });
    zone.addEventListener("dragleave", () => zone.classList.remove("is-over"));
    zone.addEventListener("drop", async (event) => {
      event.preventDefault();
      event.stopPropagation(); // keep the default handler from embedding the item
      zone.classList.remove("is-over");

      let data;
      try {
        data = JSON.parse(event.dataTransfer.getData("text/plain"));
      } catch (err) {
        return;
      }
      if (data?.type !== "Item" || !data.uuid) return;
      await this.#equipJournal(await fromUuid(data.uuid));
    });
  }

  /**
   * Items dropped anywhere else on the sheet are equipped too, instead of being
   * embedded in the actor.
   * @override
   */
  async _onDropItem(event, item) {
    return this.#equipJournal(item);
  }

  async #equipJournal(item) {
    if (!this.isEditable || !item) return;
    if (item.type !== "journal") {
      ui.notifications.warn(game.i18n.localize("BC.Sheet.Journal.WrongType"));
      return;
    }
    await this.document.update({ "system.journal": item.uuid });
  }
}
