import { evalDiceRoll, reduceSuccess } from "../rules/dice-rolling.mjs";

const TEMPLATE = "systems/brokencompass/templates/chat/roll-result.hbs";

/**
 * Roll Broken Compass dice and post the result card to chat.
 * @param {number} diceAmount     Number of d6 to roll.
 * @param {number[]} keepPairs    Dice kept from previous rolls (pairs).
 * @param {number} rollCount      0 = first roll, 1 = second roll, 2 = third roll.
 * @param {Actor} actor           Rolling actor.
 * @param {boolean} expertise     Re-roll triggered by an expertise (no penalty).
 */
export async function chatDiceRoll(diceAmount, keepPairs, rollCount, actor, expertise = false) {
  const roll = await new Roll(`${diceAmount}d6`).evaluate();
  const dice = roll.dice[0]?.results.map((r) => r.result) ?? [];
  let rollResult = evalDiceRoll(dice, keepPairs);

  if (rollCount === 1 && !rollResult.hasGenerateSuccess && !expertise) {
    // Re-roll without a new success: lose one success
    rollResult = reduceSuccess(rollResult);
  }

  if (rollCount === 2 && !rollResult.hasGenerateSuccess) {
    // Third roll without a new success: lose all successes
    rollResult.successes = { basic: 0, critical: 0, extrem: 0, impossible: 0 };
  }

  const hasRest = rollResult.restDice.length > 0;
  const templateData = {
    ...rollResult,
    rollCount: rollCount + 1,
    actorUuid: actor?.uuid ?? "",
    pairsValue: rollResult.pairsDice.join(","),
    useExpertise: hasRest && rollCount === 0,
    takeARisk: hasRest && rollCount === 0 && rollResult.hasGenerateSuccess,
    allIn: hasRest && rollCount === 1 && rollResult.hasGenerateSuccess,
  };

  const content = await foundry.applications.handlebars.renderTemplate(TEMPLATE, templateData);

  // toMessage applies the user's current chat/roll mode by default.
  await roll.toMessage({
    speaker: ChatMessage.getSpeaker({ actor }),
    content,
    flags: {
      brokencompass: {
        pairsDice: rollResult.pairsDice,
        restDice: rollResult.restDice,
        successes: rollResult.successes,
        rollCount: rollCount + 1,
      },
    },
  });
}
