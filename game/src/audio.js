// Tiny WebAudio synth: every sound is generated, no audio files.
// Browsers require a user gesture before audio can start, so the
// context is created lazily on the first key press or click.

let ctx = null;
let muted = false;

export function unlockAudio() {
  if (ctx) {
    if (ctx.state === "suspended") ctx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freqStart, freqEnd, seconds, type, volume, when = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(freqEnd, 1), t0 + seconds);
  gain.gain.setValueAtTime(volume, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + seconds + 0.02);
}

export function sfxJump() {
  tone(320, 640, 0.16, "square", 0.05);
}

export function sfxDuck() {
  tone(300, 150, 0.12, "square", 0.04);
}

export function sfxLane() {
  tone(500, 700, 0.07, "triangle", 0.045);
}

export function sfxCorn() {
  tone(880, 1320, 0.09, "sine", 0.07);
  tone(1320, 1760, 0.12, "sine", 0.06, 0.06);
}

export function sfxGobble() {
  // a cheerful two-syllable gobble
  tone(420, 240, 0.09, "sawtooth", 0.06);
  tone(460, 230, 0.11, "sawtooth", 0.06, 0.11);
  tone(520, 260, 0.14, "sawtooth", 0.05, 0.24);
}

export function sfxStumble() {
  tone(220, 70, 0.28, "sawtooth", 0.09);
}

export function sfxCaught() {
  tone(392, 392, 0.16, "triangle", 0.08);
  tone(330, 330, 0.16, "triangle", 0.08, 0.18);
  tone(262, 196, 0.34, "triangle", 0.08, 0.36);
}

export function sfxEscaped() {
  const notes = [523, 659, 784, 1047];
  notes.forEach((f, i) => tone(f, f, 0.18, "triangle", 0.07, i * 0.12));
}
