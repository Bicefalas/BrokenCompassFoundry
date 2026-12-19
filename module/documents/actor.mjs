import { chatDiceRoll } from "../chat/chat-dice-roll.mjs";

export class BCActor extends Actor {
  /**
   * Roll d6 using the Broken Compass rules and post the result card.
   * @param {number} diceAmount
   * @param {object} [options]
   * @param {number[]} [options.keepPairs=[]]
   * @param {number} [options.rollCount=0]
   * @param {boolean} [options.expertise=false]
   */
  async rollDice(diceAmount, { keepPairs = [], rollCount = 0, expertise = false } = {}) {
    if (!Number.isInteger(diceAmount) || diceAmount < 1) return;
    return chatDiceRoll(diceAmount, keepPairs, rollCount, this, expertise);
  }

  /** Flip a luck coin: tails (0) uses up one coin. */
  async flipCoin() {
    const { coins } = this.system.luck;
    if (coins < 1) return;

    const roll = await new Roll("1dc").evaluate();
    const result = roll.terms[0]?.results?.[0]?.result;

    await roll.toMessage({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      content: "",
    });

    if (result !== undefined && result < 1) {
      await this.update({ "system.luck.coins": coins - 1 });
    }
  }
}
