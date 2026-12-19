/** Static configuration shared by the data model and the sheet. */

export const FIELDS = ["action", "guts", "knowledge", "society", "wild", "crime"];

export const SKILLS = [
  "fight", "leadership", "stunt",
  "cool", "drive", "shoot",
  "culture", "firstAid", "tech",
  "charm", "eloquence", "observation",
  "scout", "survival", "tough",
  "alert", "dexterity", "stealth",
];

/** Each field with its three skills (order as printed on the character sheet). */
export const FIELD_SKILLS = [
  { name: "action", skills: ["fight", "leadership", "stunt"] },
  { name: "guts", skills: ["cool", "drive", "shoot"] },
  { name: "knowledge", skills: ["culture", "firstAid", "tech"] },
  { name: "society", skills: ["charm", "eloquence", "observation"] },
  { name: "wild", skills: ["scout", "survival", "tough"] },
  { name: "crime", skills: ["alert", "dexterity", "stealth"] },
];

/** Each field with its good (first) and bad (second) feeling. */
export const FIELD_FEELINGS = [
  { name: "action", states: ["powerful", "bleeding"] },
  { name: "guts", states: ["daring", "shocked"] },
  { name: "knowledge", states: ["focused", "dizzy"] },
  { name: "society", states: ["confident", "embarrassed"] },
  { name: "wild", states: ["fierce", "broken"] },
  { name: "crime", states: ["untouchable", "scared"] },
];

export const FEELINGS = FIELD_FEELINGS.flatMap((f) => f.states);

/**
 * The two blank rows of "Me siento": each row has a custom positive feeling (left)
 * and a custom negative one (right), both with a free name.
 */
export const CUSTOM_FEELINGS = [
  { left: "feeling_1", right: "feeling_2" },
  { left: "feeling_3", right: "feeling_4" },
];
