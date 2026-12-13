// audio.js — procedural WebAudio: whoosh, plip, bite ding, reel clicks, jingle.
let ctx = null, muted = false;
function ensure() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }
function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted || !ensure()) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, gain = 0.1, freq = 900, delay = 0) {
  if (muted || !ensure()) return;
  const t = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(ctx.destination); src.start(t);
}
export const sfx = {
  cast:   () => noise(0.35, 0.10, 1400),
  plip:   () => { tone(520, 0.16, 'sine', 0.10, 180); noise(0.12, 0.05, 700); },
  nibble: () => tone(880, 0.07, 'triangle', 0.05),
  bite:   () => { tone(1320, 0.18, 'triangle', 0.16); tone(1760, 0.22, 'triangle', 0.12, null, 0.07); },
  hook:   () => noise(0.2, 0.14, 600),
  reel:   () => tone(2400, 0.03, 'square', 0.025),
  splash: () => noise(0.3, 0.13, 500),
  snap:   () => { tone(1900, 0.12, 'sawtooth', 0.10, 300); },
  coin:   () => { tone(1568, 0.1, 'triangle', 0.1); tone(2093, 0.16, 'triangle', 0.1, null, 0.08); },
  caught: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.12, null, i * 0.09)),
  dayEnd: () => [392, 523, 659].forEach((f, i) => tone(f, 0.3, 'sine', 0.1, null, i * 0.13)),
};
// A soft lake lap under everything, started on the first user gesture.
export function startAmbience() {
  if (muted || !ensure()) return;
  noise(1.6, 0.018, 420);
}
