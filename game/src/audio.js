// audio.js — tiny synthesised sound effects with the Web Audio API.
// No audio files: every blip is an oscillator built at play time.
let audioCtx = null;

function context() {
  if (audioCtx === null) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    audioCtx = new AudioContext();
  }
  if (audioCtx.state === "suspended") void audioCtx.resume();
  return audioCtx;
}

/** One short tone: frequency in Hz, length in seconds, wave shape. */
function blip(freq, seconds, type = "sine", when = 0) {
  const ctx = context();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const start = ctx.currentTime + when;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(0.12, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + seconds + 0.05);
}

/** A bright two-note chime for a valid word. */
export function playValid() {
  blip(660, 0.12, "sine");
  blip(880, 0.18, "sine", 0.09);
}

/** A low dull buzz for an invalid word. */
export function playInvalid() {
  blip(160, 0.22, "square");
}

/** A soft tick when a tile is picked. */
export function playPick() {
  blip(520, 0.05, "triangle");
}

/** A rising arpeggio when the round ends with the target beaten. */
export function playWin() {
  blip(523, 0.14, "sine");
  blip(659, 0.14, "sine", 0.12);
  blip(784, 0.14, "sine", 0.24);
  blip(1047, 0.26, "sine", 0.36);
}

/** Unlock audio on the first user gesture (browsers require one). */
export function unlockAudio() {
  context();
}
