const ACTION_ATTR = "data-bc-action";

/**
 * Wire up the re-roll buttons of a Broken Compass chat card.
 * Buttons are removed for users who may not act for the rolling actor.
 */
export function onRenderChatMessage(message, html) {
  const card = html.querySelector(".brokencompass.chat-card");
  if (!card) return;

  const buttons = card.querySelectorAll(`button[${ACTION_ATTR}]`);
  if (!buttons.length) return;

  const uuid = card.dataset.actorUuid;
  let actor = null;
  try {
    actor = uuid ? fromUuidSync(uuid) : null;
  } catch (err) {
    actor = null;
  }

  const allowed = game.user.isGM || message.author?.id === game.user.id || actor?.isOwner;
  if (!allowed) {
    buttons.forEach((button) => button.remove());
    return;
  }

  buttons.forEach((button) => button.addEventListener("click", onReroll));
}

async function onReroll(event) {
  event.preventDefault();
  const button = event.currentTarget;
  const card = button.closest(".brokencompass.chat-card");
  const actor = await fromUuid(card?.dataset.actorUuid ?? "");
  if (!actor) {
    ui.notifications.warn("Broken Compass | Actor not found for this roll.");
    return;
  }

  const { dice, pairs, rollCount, expertise } = button.dataset;
  const keepPairs = (pairs ?? "").split(",").filter(Boolean).map(Number);

  await actor.rollDice(Number(dice), {
    keepPairs,
    rollCount: Number(rollCount),
    expertise: expertise === "1",
  });
}
