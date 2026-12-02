// main.js — Syllable Shift: the game itself.
// State machine: howto -> play (90-second round) -> end -> play again.
// The twist lives here: submitWord() scores a word, then shifts every
// letter it used one step forward in the alphabet, rewriting the board.
import {
  newBoard,
  shiftPathLetters,
  wordOnPath,
} from "./board.js";
import { isKnownWord, wordCount } from "./words.js";
import { scoreWord, TARGET_SCORE, bestWordOf } from "./scoring.js";
import {
  emptySelection,
  selectTile,
  dropLastTile,
  tileForLetter,
  attachInput,
} from "./input.js";
import {
  buildBoard,
  renderBoard,
  renderHud,
  renderCurrentWord,
  renderFeedback,
  renderFoundWords,
  renderEndScreen,
  showScreen,
} from "./render.js";
import {
  playValid,
  playInvalid,
  playPick,
  playWin,
  unlockAudio,
} from "./audio.js";
import { demoFlags, demoBoard, stageShot, playScriptedWords } from "./demo.js";

export const ROUND_SECONDS = 90;

const game = {
  screen: "howto",
  board: newBoard(),
  selection: emptySelection(),
  shiftedTiles: [],
  currentWord: "",
  found: [],
  score: 0,
  streak: 0,
  target: TARGET_SCORE,
  timeLeft: ROUND_SECONDS,
  timerId: null,
  bestWord: null,
  frozen: false,

  /** Draw everything from the current state. */
  renderAll() {
    renderBoard(
      document.getElementById("board"),
      this.board,
      this.selection,
      this.shiftedTiles,
    );
    renderHud(this);
    renderCurrentWord(this);
    renderFoundWords(this.found);
  },

  setFeedback(message, kind) {
    renderFeedback(message, kind);
  },

  showHowto() {
    this.screen = "howto";
    showScreen("howto");
  },

  /** Start a fresh round; an optional board (the demo uses a seeded one). */
  startRound(board) {
    this.stopTimer();
    this.board = board ?? newBoard();
    this.selection = emptySelection();
    this.shiftedTiles = [];
    this.currentWord = "";
    this.found = [];
    this.score = 0;
    this.streak = 0;
    this.bestWord = null;
    this.timeLeft = ROUND_SECONDS;
    this.screen = "play";
    showScreen("play");
    renderFeedback(
      "Spell a word of 3+ letters — then watch its letters SHIFT!",
      "info",
    );
    this.renderAll();
    if (!this.frozen) {
      this.timerId = window.setInterval(() => this.tick(), 1000);
    }
  },

  stopTimer() {
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
  },

  /** One second of the round clock. */
  tick() {
    if (this.screen !== "play" || this.frozen) return;
    this.timeLeft -= 1;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.renderAll();
      this.endRound();
      return;
    }
    renderHud(this);
  },

  /** Pick a tile by click, drag, or keyboard. */
  pickTile(index) {
    if (this.screen !== "play") return;
    unlockAudio();
    const next = selectTile(this.selection, index);
    if (next.length === this.selection.length) {
      // Tapped a tile that cannot join: explain why, briefly.
      if (this.selection.includes(index)) {
        renderFeedback("That letter is already in your word.", "bad");
      } else {
        renderFeedback("Letters must touch — pick a neighbour.", "bad");
      }
      playInvalid();
      return;
    }
    this.selection = next;
    this.currentWord = wordOnPath(this.board, this.selection);
    playPick();
    this.renderAll();
  },

  /** Type a letter: pick a matching tile that touches the last one. */
  typeLetter(letter) {
    if (this.screen !== "play") return;
    const index = tileForLetter(this.board, this.selection, letter);
    if (index < 0) {
      renderFeedback(
        `No "${letter.toUpperCase()}" touches your word — try another tile.`,
        "bad",
      );
      return;
    }
    this.pickTile(index);
  },

  /** Clear the current selection. */
  clearSelection() {
    this.selection = emptySelection();
    this.currentWord = "";
    this.renderAll();
  },

  /** Submit the word being spelled. Returns { ok, reason? }. */
  submitWord() {
    if (this.screen !== "play") return { ok: false, reason: "not-playing" };
    const word = this.currentWord;
    if (word.length < 3) {
      this.streak = 0;
      renderFeedback(`"${word || "…"}" is too short — words need 3+ letters.`, "bad");
      playInvalid();
      this.renderAll();
      return { ok: false, reason: "too-short" };
    }
    if (this.found.some((entry) => entry.word === word)) {
      this.streak = 0;
      renderFeedback(`"${word}" is already found — find a new word!`, "bad");
      playInvalid();
      this.renderAll();
      return { ok: false, reason: "already-found" };
    }
    if (!isKnownWord(word)) {
      this.streak = 0;
      renderFeedback(`"${word}" is not in the word list — try another.`, "bad");
      playInvalid();
      this.renderAll();
      return { ok: false, reason: "not-in-list" };
    }
    const result = scoreWord(word, this.streak);
    this.score += result.points;
    this.streak += 1;
    this.found.push({ word, points: result.points });
    this.bestWord = bestWordOf(this.found);
    // The twist: every letter used shifts one step forward in the alphabet.
    const used = [...this.selection];
    this.board = shiftPathLetters(this.board, used);
    this.shiftedTiles = used;
    this.selection = emptySelection();
    this.currentWord = "";
    const shiftedNote = used
      .map((i, k) => `${word[k]}→${this.board[i]}`)
      .join(" ");
    renderFeedback(
      `${word} +${result.points}! Letters shifted: ${shiftedNote}`,
      "ok",
    );
    playValid();
    this.renderAll();
    return { ok: true, points: result.points };
  },

  /** The round is over: stop the clock and show the results. */
  endRound() {
    this.stopTimer();
    this.screen = "end";
    this.bestWord = bestWordOf(this.found);
    if (this.score >= this.target) playWin();
    renderEndScreen(this);
    showScreen("end");
  },
};

// Expose the game for the demo auto-player and for headless checks.
window.__syllableShift = game;

/** Wire the page up once the DOM is ready. */
function boot() {
  const boardEl = document.getElementById("board");
  buildBoard(boardEl, (index) => game.pickTile(index));
  attachInput(boardEl, {
    onPick: (index) => game.pickTile(index),
    onSubmit: () => game.submitWord(),
    onClear: () => game.clearSelection(),
    onBackspace: () => {
      game.selection = dropLastTile(game.selection);
      game.currentWord = wordOnPath(game.board, game.selection);
      game.renderAll();
    },
    onTypeLetter: (letter) => game.typeLetter(letter),
  });

  document
    .getElementById("submit-word")
    .addEventListener("click", () => game.submitWord());
  document
    .getElementById("clear-word")
    .addEventListener("click", () => game.clearSelection());
  document
    .getElementById("start-round")
    .addEventListener("click", () => {
      unlockAudio();
      game.startRound();
    });
  document
    .getElementById("play-again")
    .addEventListener("click", () => {
      unlockAudio();
      game.startRound();
    });
  document
    .getElementById("how-to-again")
    .addEventListener("click", () => game.showHowto());

  const countEl = document.getElementById("word-count");
  if (countEl) countEl.textContent = String(wordCount());
  const targetEl = document.getElementById("howto-target");
  if (targetEl) targetEl.textContent = String(TARGET_SCORE);

  game.renderAll();
  game.showHowto();

  // Demo / staging mode: ?demo=1 auto-plays, ?shot=... stages a moment.
  const flags = demoFlags();
  if (flags.demo || flags.shot) {
    game.frozen = true;
    if (flags.shot) {
      stageShot(game, flags.shot);
      game.frozen = true;
      game.stopTimer();
      game.renderAll();
    } else {
      // Plain ?demo=1: start a round on a seeded board and auto-play words.
      game.frozen = false;
      game.startRound(demoBoard());
      const autoPlay = () => {
        if (game.screen !== "play") return;
        const before = game.found.length;
        playScriptedWords(game, 1);
        if (game.found.length === before) return; // no more words to find
        window.setTimeout(autoPlay, 600);
      };
      window.setTimeout(autoPlay, 600);
    }
    document.body.classList.add("demo");
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
