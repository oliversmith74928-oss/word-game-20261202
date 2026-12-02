// board.js — the 4x4 letter board: building it, adjacency, and the twist.
// The twist: after a word is accepted, every letter it used shifts one step
// forward in the alphabet (A -> B, ... Z -> A), so the board rewrites itself
// with every word you find.
import { WORDS } from "./words.js";

export const BOARD_SIZE = 4;
export const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

// Letters weighted roughly like English, so boards usually hold real words.
const LETTER_BAG =
  "EEEEEEEEEEEEAAAAAAAAAIIIIIIIIOOOOOOOO" +
  "NNNNNNRRRRRRTTTTTTLLLLSSSSUUUUDDDDGG" +
  "BBCCMMPPFFHHVVWWYYKJXQZ";

function randomLetter() {
  return LETTER_BAG[Math.floor(Math.random() * LETTER_BAG.length)];
}

/** Shift one letter one step forward in the alphabet; Z wraps to A. */
export function shiftLetter(letter) {
  const i = ALPHABET.indexOf(letter);
  return ALPHABET[(i + 1) % ALPHABET.length];
}

/** A fresh random board: a flat array of 16 capital letters, row by row. */
export function newBoard() {
  const letters = [];
  for (let i = 0; i < BOARD_SIZE * BOARD_SIZE; i++) letters.push(randomLetter());
  return letters;
}

/** Row and column of a flat board index. */
export function rowCol(index) {
  return { row: Math.floor(index / BOARD_SIZE), col: index % BOARD_SIZE };
}

/** True when two tiles touch, including diagonally. */
export function areAdjacent(a, b) {
  const pa = rowCol(a);
  const pb = rowCol(b);
  return (
    a !== b &&
    Math.abs(pa.row - pb.row) <= 1 &&
    Math.abs(pa.col - pb.col) <= 1
  );
}

/** The word spelled by a path of tile indexes on a board. */
export function wordOnPath(board, path) {
  return path.map((i) => board[i]).join("");
}

/** Apply the twist: shift every letter on the path one step forward. */
export function shiftPathLetters(board, path) {
  const next = board.slice();
  for (const i of path) next[i] = shiftLetter(board[i]);
  return next;
}

/**
 * Find a path for a word on the board (depth-first, tiles used once),
 * or null when the word is not on the board.
 */
export function findWordPath(board, word) {
  const letters = word.toUpperCase().split("");
  const used = new Set();
  function walk(pos, depth) {
    if (depth === letters.length) return [];
    for (let i = 0; i < board.length; i++) {
      if (used.has(i) || board[i] !== letters[depth]) continue;
      if (depth > 0 && !areAdjacent(pos, i)) continue;
      used.add(i);
      const rest = walk(i, depth + 1);
      if (rest !== null) return [i, ...rest];
      used.delete(i);
    }
    return null;
  }
  return walk(-1, 0);
}

/** Every listed word that can be spelled on this board, with its path. */
export function findableWords(board, limit = 40) {
  const found = [];
  for (const word of WORDS) {
    if (word.length < 3) continue;
    const path = findWordPath(board, word);
    if (path) found.push({ word: word.toUpperCase(), path });
    if (found.length >= limit) break;
  }
  return found;
}

/**
 * Build a board that is guaranteed to hold a few known words: lay the given
 * words down along wandering paths, then fill the rest with random letters.
 * Used for the demo/staging mode so a scripted round always has words to play.
 */
export function seededBoard(words) {
  const board = new Array(BOARD_SIZE * BOARD_SIZE).fill(null);
  const used = new Set();
  for (const word of words) {
    const letters = word.toUpperCase().split("");
    // Try a few random starts until one path fits the empty tiles.
    for (let attempt = 0; attempt < 60; attempt++) {
      const start = Math.floor(Math.random() * board.length);
      const path = [start];
      let ok = true;
      for (let k = 1; k < letters.length; k++) {
        const last = path[path.length - 1];
        const neighbours = [];
        for (let i = 0; i < board.length; i++) {
          if (path.includes(i)) continue;
          if (areAdjacent(last, i)) neighbours.push(i);
        }
        if (neighbours.length === 0) {
          ok = false;
          break;
        }
        path.push(neighbours[Math.floor(Math.random() * neighbours.length)]);
      }
      if (!ok) continue;
      // Only take the path if every tile is still empty.
      if (path.some((i) => board[i] !== null)) continue;
      path.forEach((tile, k) => {
        board[tile] = letters[k];
        used.add(tile);
      });
      break;
    }
  }
  for (let i = 0; i < board.length; i++) {
    if (board[i] === null) board[i] = randomLetter();
  }
  return board;
}
