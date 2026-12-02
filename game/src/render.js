// render.js — everything the player sees: the board, the score bar,
// the current word, the feedback line, and the found-words list.
// Render functions take plain state and write it into the DOM; they hold
// no game logic of their own.
import { BOARD_SIZE, rowCol } from "./board.js";

/** Build the 16 tile buttons once; later renders only update their text. */
export function buildBoard(boardEl, onTileClick) {
  boardEl.innerHTML = "";
  for (let i = 0; i < BOARD_SIZE * BOARD_SIZE; i++) {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "tile";
    tile.dataset.tile = String(i);
    tile.setAttribute("aria-label", `Tile ${i + 1}`);
    tile.addEventListener("click", () => onTileClick(i));
    boardEl.appendChild(tile);
  }
}

/** Paint the letters, highlight the selection, and mark just-shifted tiles. */
export function renderBoard(boardEl, board, selection, shiftedTiles) {
  const tiles = boardEl.querySelectorAll("[data-tile]");
  tiles.forEach((tile) => {
    const i = Number(tile.dataset.tile);
    tile.textContent = board[i];
    tile.classList.toggle("selected", selection.includes(i));
    const order = selection.indexOf(i);
    tile.dataset.order = order >= 0 ? String(order + 1) : "";
    tile.classList.toggle("shifted", shiftedTiles.includes(i));
  });
}

/** Score, target, streak, words found, and the time left. */
export function renderHud(state) {
  const set = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };
  set("score-value", String(state.score));
  set("target-value", String(state.target));
  set("streak-value", state.streak > 1 ? `x${state.streak} streak` : "—");
  set("words-count", String(state.found.length));
  set("time-value", `${state.timeLeft}s`);
  const timer = document.getElementById("time-value");
  if (timer) timer.classList.toggle("low", state.timeLeft <= 10);
  const bar = document.getElementById("target-bar-fill");
  if (bar) {
    bar.style.width = `${Math.min(100, (state.score / state.target) * 100)}%`;
  }
  const label = document.getElementById("target-label");
  if (label) {
    label.textContent =
      state.score >= state.target
        ? "Target beaten — keep going!"
        : `${state.target - state.score} points to target`;
  }
}

/** The word being spelled right now, and the Submit / Clear buttons. */
export function renderCurrentWord(state) {
  const el = document.getElementById("current-word");
  if (el) {
    el.textContent = state.currentWord || "Pick letters…";
    el.classList.toggle("empty", state.currentWord.length === 0);
  }
  const submit = document.getElementById("submit-word");
  if (submit) submit.disabled = state.currentWord.length < 3;
}

/** One line of feedback under the board: kind is "ok", "bad" or "info". */
export function renderFeedback(message, kind = "info") {
  const el = document.getElementById("feedback");
  if (!el) return;
  el.textContent = message;
  el.dataset.kind = kind;
}

/** The list of words found this round, newest first. */
export function renderFoundWords(found) {
  const list = document.getElementById("found-words");
  if (!list) return;
  list.innerHTML = "";
  if (found.length === 0) {
    const li = document.createElement("li");
    li.className = "none-yet";
    li.textContent = "No words yet — find your first!";
    list.appendChild(li);
    return;
  }
  for (const entry of [...found].reverse()) {
    const li = document.createElement("li");
    const word = document.createElement("span");
    word.className = "found-word";
    word.textContent = entry.word;
    const points = document.createElement("span");
    points.className = "found-points";
    points.textContent = `+${entry.points}`;
    li.append(word, points);
    list.appendChild(li);
  }
}

/** Show one screen (howto / play / end) and hide the others. */
export function showScreen(name) {
  for (const screen of document.querySelectorAll(".screen")) {
    screen.classList.toggle("active", screen.dataset.screen === name);
  }
}

/** Fill the end-of-round screen with the round's results. */
export function renderEndScreen(state) {
  const set = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };
  set("end-score", String(state.score));
  set("end-target", String(state.target));
  set("end-words", String(state.found.length));
  const best = state.bestWord;
  set("end-best", best ? `${best.word} (+${best.points})` : "—");
  const verdict = document.getElementById("end-verdict");
  if (verdict) {
    verdict.textContent =
      state.score >= state.target
        ? "🎉 Target beaten! You win this round."
        : "So close — one more round?";
    verdict.dataset.win = state.score >= state.target ? "yes" : "no";
  }
  const list = document.getElementById("end-word-list");
  if (list) {
    list.innerHTML = "";
    for (const entry of state.found) {
      const li = document.createElement("li");
      li.textContent = `${entry.word}  +${entry.points}`;
      list.appendChild(li);
    }
    if (state.found.length === 0) {
      const li = document.createElement("li");
      li.textContent = "No words found this round.";
      list.appendChild(li);
    }
  }
}
