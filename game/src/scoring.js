// scoring.js — how a word scores, and the streak bonus.
// Longer words and rarer letters pay more; a streak of consecutive valid
// words without a miss adds a growing bonus.
import { ALPHABET } from "./board.js";

// Letter values: common letters pay 1, rare letters up to 10.
const LETTER_VALUES = {
  A: 1, E: 1, I: 1, O: 1, N: 1, R: 1, T: 1, L: 1, S: 1, U: 1,
  D: 2, G: 2,
  B: 3, C: 3, M: 3, P: 3,
  F: 4, H: 4, V: 4, W: 4, Y: 4,
  K: 5,
  J: 8, X: 8,
  Q: 10, Z: 10,
};

export function letterValue(letter) {
  return LETTER_VALUES[letter] ?? 1;
}

/** Length bonus: 3 letters none, 4 a little, 5 more, 6+ a lot. */
export function lengthBonus(word) {
  if (word.length >= 6) return 20;
  if (word.length === 5) return 10;
  if (word.length === 4) return 5;
  return 0;
}

/**
 * Score one word. `streak` is how many valid words in a row came before it
 * (0 for the first word of a streak): the streak bonus is +2 per step.
 * Returns { points, letters, lengthBonus, streakBonus }.
 */
export function scoreWord(word, streak) {
  const letters = word
    .toUpperCase()
    .split("")
    .reduce((sum, ch) => sum + letterValue(ch), 0);
  const bonus = lengthBonus(word);
  const streakBonus = streak * 2;
  return {
    points: letters + bonus + streakBonus,
    letters,
    lengthBonus: bonus,
    streakBonus,
  };
}

/** The target score for a 90-second round. */
export const TARGET_SCORE = 120;

/** The best word so far: highest points, then longest. */
export function bestWordOf(found) {
  if (found.length === 0) return null;
  return found.reduce((best, entry) =>
    entry.points > best.points ||
    (entry.points === best.points && entry.word.length > best.word.length)
      ? entry
      : best
  );
}
