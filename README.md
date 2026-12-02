# Syllable Shift

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/oliversmith74928-oss/word-game-20261202/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/oliversmith74928-oss/word-game-20261202/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

An original browser word game for the make.fun bounty
**“Build a Word Game People Want to Play”**.

## The game

**Syllable Shift** — a 4×4 grid of letters. Click or drag across touching
letters (diagonals count) — or type on your keyboard — to spell a word of
3 or more letters, then submit it.

**The twist:** every letter you use **shifts one step forward in the
alphabet** (A→B, … Z→A). Each word you find rewrites the board, so the
letters you just spent become the raw material for your next word.

- 90-second rounds, target score of 120 to beat
- Longer words and rarer letters score more; consecutive valid words earn
  a growing streak bonus
- Clear feedback on every attempt: too short, already found, not in the
  word list, or the points you scored and how the letters shifted
- Built-in hand-written word list of common English words — no downloads
- Synthesised WebAudio blips for valid/invalid words — no audio files
- How-to-play screen, live round, and end-of-round results with score,
  words found, and best word

## Play it

Serve `game/` with any static server and open `index.html` — no build step,
no network requests, no libraries.

```sh
cd game && python3 -m http.server 8080
# open http://localhost:8080
```

Demo/staging mode for screenshots: `?demo=1` auto-plays a scripted round,
and `?shot=howto|mid|end` stages one of the three moments.

## How the twist works

Every letter you spend comes back changed. Submit `CAT` and the C, A and T
on the board become D, B and U. A word you cannot spell yet may appear after
two or three other words shift the right letters into place — so the best
play is often the word that sets up the next one.

## Verify locally

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/dossier.json
```

Run it twice and `diff -r` the two outputs: they are byte-identical.

## Files

- `game/index.html` — the page
- `game/style.css` — all styling
- `game/src/words.js` — the hand-written word list
- `game/src/board.js` — the board, adjacency, and the letter-shift twist
- `game/src/scoring.js` — letter values, length and streak bonuses
- `game/src/input.js` — mouse, touch-drag, and keyboard selection
- `game/src/render.js` — board, HUD, feedback, and results screens
- `game/src/audio.js` — synthesised WebAudio sound effects
- `game/src/demo.js` — scripted auto-play and screenshot staging
- `game/src/main.js` — the game state machine
- `main.ts` — hands the game in (copies `game/` + `screenshots/`, writes `dossier.json`)
- `screenshots/` — real renders of the game in a browser
