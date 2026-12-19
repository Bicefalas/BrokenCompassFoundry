import { FIELDS, SKILLS, FEELINGS, CUSTOM_FEELINGS } from "../config.mjs";

import { text, flag, rank, count, numbered, group } from "./schema-helpers.mjs";

const { SchemaField, StringField } = foundry.data.fields;

/**
 * Data model of a Broken Compass player character.
 * Replaces the old template.json definition (same structure, now validated).
 */
export class BCCharacterData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      journal: new StringField({ required: true, nullable: false, blank: true, initial: "" }),
      id: new SchemaField({
        callMe: text(),
        heritage: text(),
        homeland: text(),
        workplace: text(),
        wordsToLiveBy: text(),
      }),
      luck: new SchemaField({
        points: count(0),
        maxPoints: count(10),
        coins: count(1),
      }),
      fields: group(FIELDS, () => rank(2)),
      skills: group(SKILLS, () => rank(1)),
      feelings: group(FEELINGS, flag),
      customFeelings: group(
        CUSTOM_FEELINGS.flatMap((row) => [row.left, row.right]),
        () => new SchemaField({ name: text(), active: flag() })
      ),
      expertise: group(numbered("expertise", 6), text),
      scars: group(numbered("scars", 6), text),
      weapons: group(numbered("weapon", 5), () => new SchemaField({ name: text(), description: text() })),
      pockets: group(numbered("pocket", 4), text),
      bag: group(numbered("bag", 4), text),
      backpack: group(numbered("backpack", 5), text),
      mags: group(
        numbered("mag", 3),
        () => new SchemaField({ type: text(), pocket: text(), bag: text(), backpack: text() })
      ),
    };
  }
}
