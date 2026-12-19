import { FIELDS } from "../config.mjs";
import { text, flag, rank, numbered, group } from "./schema-helpers.mjs";

const { SchemaField } = foundry.data.fields;

/**
 * Data model of the Broken Compass travel journal (shared by the group).
 * Mirrors the "Diario de viaje" page of the official character sheet.
 */
export class BCJournalData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      seeking: text(),
      rival: text(),
      treasureClues: group(numbered("clue", 7), text),
      rivalClues: group(numbered("clue", 7), text),

      season: text(),
      epoch: text(),
      episodes: group(numbered("episode", 10), text),
      clock: group(numbered("hour", 12), flag),

      // Gold bars: 1 + 2 + 3 + 4 boxes, one row per tier
      wealth: new SchemaField({
        loaded: group(numbered("bar", 1), flag),
        rich: group(numbered("bar", 2), flag),
        wellOff: group(numbered("bar", 3), flag),
        gettingBy: group(numbered("bar", 4), flag),
      }),

      // The two boxes under "Activos": free text, 3 luck circles and the six fields
      assets: group(
        ["asset_1", "asset_2"],
        () =>
          new SchemaField({
            text: text(),
            luck: group(numbered("point", 3), flag),
            fields: group(FIELDS, () => rank(1)),
          })
      ),

      vehicle: new SchemaField({
        name: text(),
        model: text(),
        luck: group(numbered("point", 3), flag),
        water: flag(),
        land: flag(),
        air: flag(),
      }),
    };
  }
}
