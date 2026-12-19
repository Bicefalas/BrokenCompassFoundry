/**
 * Pure Broken Compass dice rules (no Foundry dependencies).
 * Logic is identical to the original system; only the numeric typing of dice was tightened.
 */

function countEquals(values) {
  const count = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
  values.forEach((value) => (count[value] = (count[value] || 0) + 1));
  return count;
}

function countSuccess(values) {
  const result = { basic: 0, critical: 0, extrem: 0, impossible: 0 };
  for (const value of Object.values(countEquals(values))) {
    if (value === 2) result.basic++;
    else if (value === 3) result.critical++;
    else if (value === 4) result.extrem++;
    else if (value >= 5) result.impossible++;
  }
  return result;
}

export function evalDiceRoll(dices = [], keepPairs = []) {
  const values = [...keepPairs, ...dices];
  const equals = countEquals(values);
  const successes = countSuccess(values);

  const restDice = [];
  const pairsDice = [];
  values.forEach((dice) => {
    if (equals[dice] >= 2) pairsDice.push(dice);
    else restDice.push(dice);
  });
  pairsDice.sort((a, b) => a - b);

  return {
    roll: dices,
    pairsDice,
    restDice,
    successes,
    equals,
    hasGenerateSuccess: dices.length > restDice.length,
  };
}

export function reduceSuccess(rollResult) {
  const successes = { ...rollResult.successes };

  if (successes.basic > 0) successes.basic--;
  else if (successes.critical > 0) successes.critical--;
  else if (successes.extrem > 0) successes.extrem--;
  else if (successes.impossible > 0) successes.impossible--;

  return { ...rollResult, successes };
}
