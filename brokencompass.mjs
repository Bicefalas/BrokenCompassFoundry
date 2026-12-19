import { BCCharacterData } from "./module/data/character-data.mjs";
import { BCActor } from "./module/documents/actor.mjs";
import { BCJournalData } from "./module/data/journal-data.mjs";
import { BCActorSheet } from "./module/sheets/actor-sheet.mjs";
import { BCJournalSheet } from "./module/sheets/journal-sheet.mjs";
import { onRenderChatMessage } from "./module/chat/chat-hooks.mjs";

Hooks.once("init", async () => {
  console.log("BrokenCompass | Initializing Broken Compass game system");

  // Documents and data models
  CONFIG.Actor.documentClass = BCActor;
  CONFIG.Actor.dataModels.character = BCCharacterData;
  CONFIG.Item.dataModels.journal = BCJournalData;

  // Sheets
  foundry.applications.apps.DocumentSheetConfig.registerSheet(Actor, "brokencompass", BCActorSheet, {
    types: ["character"],
    makeDefault: true,
    label: "BC.name",
  });
  foundry.applications.apps.DocumentSheetConfig.registerSheet(Item, "brokencompass", BCJournalSheet, {
    types: ["journal"],
    makeDefault: true,
    label: "BC.Journal.SheetLabel",
  });

  // Templates used as partials
  await foundry.applications.handlebars.loadTemplates([
    "systems/brokencompass/templates/actor/partials/dice-tray.hbs",
    "systems/brokencompass/templates/actor/partials/fields.hbs",
    "systems/brokencompass/templates/actor/partials/value-indicator.hbs",
  ]);
});

Hooks.on("renderChatMessageHTML", onRenderChatMessage);
