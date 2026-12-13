// cast-and-bite.js — charge, throw, then read the bobber: nibble or true bite.
import { VIEW, ANGLER, SPECIES, RARITY_W, castReach, biteSpeed, rareBoost } from './config.js';
import { spotOf, phaseOf, weatherOf, say, addRipple, addParticles } from './state.js';
import { sfx } from './audio.js';

export function startCharge(s) {
  if (s.mode !== 'idle') return false;
  s.mode = 'power'; s.power = 0; s.powerDir = 1;
  say(s, 'Release to cast — farther reaches deeper, rarer water.');
  return true;
}
export function updateCharge(s, dt) {
  s.power += s.powerDir * dt * 0.85;
  if (s.power >= 1) { s.power = 1; s.powerDir = -1; }
  if (s.power <= 0) { s.power = 0; s.powerDir = 1; }
}
export function releaseCast(s) {
  if (s.mode !== 'power') return;
  const reach = castReach(s);
  const frac = 0.18 + s.power * reach;
  s.castX = 330 + frac * (VIEW.sceneW - 380);
  s.mode = 'flying'; s.flyT = 0;
  s.bobber = { x: ANGLER.rodTipX, y: ANGLER.rodTipY };
  sfx.cast();
  say(s, s.power > 0.8 ? 'A long cast into deep water…' : 'Cast away. Watch the bobber.');
}
export function updateFlight(s, dt) {
  s.flyT += dt * 1.5;
  const t = Math.min(1, s.flyT);
  const x0 = ANGLER.rodTipX, y0 = ANGLER.rodTipY;
  s.bobber.x = x0 + (s.castX - x0) * t;
  s.bobber.y = y0 + (VIEW.waterY + 6 - y0) * t - Math.sin(t * Math.PI) * 150;
  if (t >= 1) landBobber(s);
}
function landBobber(s) {
  s.mode = 'waiting';
  s.bobber.y = VIEW.waterY + 6;
  addRipple(s, s.bobber.x, VIEW.waterY + 8, true);
  addParticles(s, s.bobber.x, VIEW.waterY + 4, 10, '#dff4f2', 90);
  sfx.plip();
  beginWait(s);
}
// Which species can feed here, now — spot and phase both gate the table.
export function speciesTable(s) {
  const spot = spotOf(s).id, phase = phaseOf(s).id;
  const deepBonus = s.castX > 700 ? 1.8 : s.castX > 560 ? 1.25 : 0.7;
  return SPECIES.filter((f) => f.spots.includes(spot) && f.phases.includes(phase))
    .map((f) => ({ fish: f, w: RARITY_W[f.rarity] *
      (f.rarity === 'common' ? 1 : rareBoost(s) * deepBonus) }));
}
export function rollSpecies(s) {
  const table = speciesTable(s);
  if (!table.length) return SPECIES[1];
  let total = 0; for (const e of table) total += e.w;
  let r = s.rng.next() * total;
  for (const e of table) { r -= e.w; if (r <= 0) return e.fish; }
  return table[table.length - 1].fish;
}

// The wait: a shadow circles in, fake nibbles tease, then the true bite.
// Hooking on a nibble scares the fish; waiting too long loses the bite.
export function beginWait(s) {
  const speed = biteSpeed(s) * weatherOf(s).biteMul;
  s.wait = {
    species: rollSpecies(s), stage: 'approach', t: 0,
    approachFor: s.rng.range(1.6, 3.4) / speed,
    nibblesLeft: s.rng.int(0, 2), nibbleFor: 0, gapFor: 0, biteFor: 0,
    shadowX: s.castX + s.rng.range(120, 220), shadowY: VIEW.waterY + s.rng.range(70, 150),
    bobDip: 0,
  };
  say(s, 'Something is out there… watch the shadow, not just the bobber.');
}
export function updateWait(s, dt) {
  const w = s.wait; if (!w) return;
  w.t += dt;
  const homeX = s.bobber.x + Math.sin(s.t * 0.9) * 26;
  w.shadowX += (homeX - w.shadowX) * Math.min(1, dt * (w.stage === 'approach' ? 0.55 : 2.2));
  w.shadowY += ((VIEW.waterY + 64) - w.shadowY) * Math.min(1, dt * 0.8);
  w.bobDip = Math.max(0, w.bobDip - dt * 3);
  if (w.stage === 'approach' && w.t >= w.approachFor) {
    if (w.nibblesLeft > 0) { w.stage = 'nibble'; w.t = 0; w.nibbleFor = 0.55; w.bobDip = 0.45; sfx.nibble();
      say(s, '…a nibble. Not yet — that is a tease.'); }
    else startBite(s);
  } else if (w.stage === 'nibble' && w.t >= w.nibbleFor) {
    w.nibblesLeft -= 1; w.stage = 'gap'; w.t = 0;
    w.gapFor = s.rng.range(0.7, 1.6) / biteSpeed(s);
  } else if (w.stage === 'gap' && w.t >= w.gapFor) {
    if (w.nibblesLeft > 0) { w.stage = 'nibble'; w.t = 0; w.nibbleFor = 0.55; w.bobDip = 0.45; sfx.nibble(); }
    else startBite(s);
  } else if (w.stage === 'bite' && w.t >= w.biteFor) {
    s.mode = 'idle'; s.wait = null; s.bobber = null;
    say(s, 'Too slow — it took the bait and left. Cast again.');
  }
}
function startBite(s) {
  const w = s.wait;
  w.stage = 'bite'; w.t = 0; w.biteFor = 0.95; w.bobDip = 1;
  addRipple(s, s.bobber.x, VIEW.waterY + 8, true);
  addParticles(s, s.bobber.x, VIEW.waterY + 2, 14, '#eafaf6', 120);
  sfx.bite();
  say(s, 'BITE! Strike now — SPACE or click!');
}
// Returns 'perfect' | 'hooked' | 'scared' | 'nothing' for the input layer.
export function tryHook(s) {
  const w = s.wait;
  if (s.mode !== 'waiting' || !w) return 'nothing';
  if (w.stage === 'bite') {
    const perfect = w.t <= 0.34;
    const species = w.species;
    s.wait = null;
    return { species, perfect };
  }
  s.mode = 'idle'; s.wait = null; s.bobber = null;
  sfx.splash();
  say(s, w.stage === 'nibble'
    ? 'You struck at a nibble — it bolted. Wait for the bobber to sink!'
    : 'Too eager — you scared it off. Let the shadow settle.');
  return 'scared';
}
export function cancelCast(s) {
  if (s.mode === 'waiting' || s.mode === 'flying') {
    s.mode = 'idle'; s.wait = null; s.bobber = null;
    say(s, 'Reeled in empty. Pick a spot and cast again.');
  }
}
