// input.js — picking tiles with mouse, touch drag, and keyboard.
// A selection is a path of tile indexes: each new tile must touch the last
// one (diagonals count) and must not already be in the path. Typing a letter
// picks a matching tile the same way; Enter submits, Backspace drops the
// last tile, Escape clears the whole selection.
import { areAdjacent, BOARD_SIZE } from "./board.js";

/** A fresh empty selection. */
export function emptySelection() {
  return [];
}

/** Can this tile join the selection? */
export function canSelect(selection, index) {
  if (selection.includes(index)) return false;
  if (selection.length === 0) return true;
  return areAdjacent(selection[selection.length - 1], index);
}

/** Add a tile when it is allowed; returns the new selection. */
export function selectTile(selection, index) {
  if (!canSelect(selection, index)) return selection;
  return [...selection, index];
}

/** Drop the last tile from the selection. */
export function dropLastTile(selection) {
  return selection.slice(0, -1);
}

/** Find a tile holding this letter that the selection may take next. */
export function tileForLetter(board, selection, letter) {
  const upper = letter.toUpperCase();
  for (let i = 0; i < board.length; i++) {
    if (board[i] === upper && canSelect(selection, i)) return i;
  }
  return -1;
}

/**
 * Wire up the board element and the keyboard.
 * `hooks` supplies: onPick(index), onSubmit(), onClear(), onBackspace().
 * Returns a cleanup function that removes the listeners.
 */
export function attachInput(boardEl, hooks) {
  let dragging = false;

  function tileIndexFromEvent(event) {
    const tile = event.target.closest("[data-tile]");
    if (!tile || !boardEl.contains(tile)) return -1;
    return Number(tile.dataset.tile);
  }

  function onPointerDown(event) {
    const index = tileIndexFromEvent(event);
    if (index < 0) return;
    dragging = true;
    hooks.onPick(index);
    event.preventDefault();
  }

  function onPointerOver(event) {
    if (!dragging) return;
    const index = tileIndexFromEvent(event);
    if (index >= 0) hooks.onPick(index);
  }

  function onPointerUp() {
    dragging = false;
  }

  function onKeyDown(event) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === "Enter") {
      hooks.onSubmit();
      event.preventDefault();
    } else if (event.key === "Backspace") {
      hooks.onBackspace();
      event.preventDefault();
    } else if (event.key === "Escape") {
      hooks.onClear();
    } else if (/^[a-zA-Z]$/.test(event.key)) {
      hooks.onTypeLetter(event.key);
    }
  }

  boardEl.addEventListener("pointerdown", onPointerDown);
  boardEl.addEventListener("pointerover", onPointerOver);
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("keydown", onKeyDown);

  return () => {
    boardEl.removeEventListener("pointerdown", onPointerDown);
    boardEl.removeEventListener("pointerover", onPointerOver);
    window.removeEventListener("pointerup", onPointerUp);
    window.removeEventListener("keydown", onKeyDown);
  };
}

/** The tile's row/col grid position, for the board's CSS grid. */
export function tilePosition(index) {
  return {
    row: Math.floor(index / BOARD_SIZE) + 1,
    col: (index % BOARD_SIZE) + 1,
  };
}
