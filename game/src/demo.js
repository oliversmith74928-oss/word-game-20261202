// demo.js — the demo/staging mode for screenshots and headless checks.
// ?demo=1 auto-plays a scripted round: it finds real words on the board
// and submits them, so a screenshot shows a round in progress.
// ?shot=howto | mid | end stages one of the three moments and freezes it:
//   howto — the how-to-play screen, rules and controls on show;
//   mid   — a round in progress, with words found and feedback visible;
//   end   — the end-of-round screen with score, words and best word.
// Demo mode never changes normal play: it only runs when the URL asks for it.
import { seededBoard, findableWords, shiftPathLetters, wordOnPath } from "./board.js";
import { scoreWord } from "./scoring.js";
import { isKnownWord } from "./words.js";

const DEMO_WORDS = ["SHIFT", "WORD", "PLAY", "GAME", "STAR"];

/** Read the demo flags from the page URL. */
export function demoFlags() {
  const params = new URLSearchParams(window.location.search);
  return {
    demo: params.get("demo") === "1",
    shot: params.get("shot") || null,
  };
}

/**
 * A board guaranteed to hold the demo words, so the scripted round always
 * has something to play.
 */
export function demoBoard() {
  return seededBoard(DEMO_WORDS);
}

/**
 * Play a scripted mini-round on the live game object: pick up to `count`
 * findable words, submit each through the game's own submit path, and
 * return the words played. Used by the mid and end shots.
 */
export function playScriptedWords(game, count = 3) {
  const played = [];
  for (let step = 0; step < count; step++) {
    const options = findableWords(game.board, 12).filter(
      (entry) => !game.found.some((f) => f.word === entry.word),
    );
    if (options.length === 0) break;
    const pick = options[0];
    game.selection = [...pick.path];
    game.currentWord = pick.word;
    const result = game.submitWord();
    if (result.ok) played.push(pick.word);
  }
  return played;
}

/**
 * Stage one moment for a screenshot. Returns the screen name to show.
 * The caller freezes the timer after staging.
 */
export function stageShot(game, shot) {
  if (shot === "howto") {
    game.showHowto();
    return "howto";
  }
  if (shot === "mid") {
    game.startRound(demoBoard());
    playScriptedWords(game, 3);
    // Leave a live partial selection on the board, like a player mid-word.
    const options = findableWords(game.board, 12).filter(
      (entry) => !game.found.some((f) => f.word === entry.word),
    );
    if (options.length > 0) {
      const pick = options[0];
      game.selection = pick.path.slice(0, 2);
    } else {
      // No fresh word left on this board: show any two touching tiles.
      game.selection = [0, 1];
    }
    game.currentWord = wordOnPath(game.board, game.selection);
    const last = game.found[game.found.length - 1];
    game.setFeedback(
      last
        ? `${last.word} +${last.points}! Its letters just shifted one step forward (A→B … Z→A).`
        : "Spell a word of 3+ letters — then watch its letters SHIFT!",
      "ok",
    );
    game.timeLeft = 47;
    game.renderAll();
    return "play";
  }
  if (shot === "end") {
    game.startRound(demoBoard());
    playScriptedWords(game, 5);
    game.timeLeft = 0;
    game.endRound();
    return "end";
  }
  return "howto";
}

/** Validate a word the same way the game does, for the auto-player. */
export function demoWordIsValid(word) {
  return isKnownWord(word);
}

export { scoreWord, shiftPathLetters };
