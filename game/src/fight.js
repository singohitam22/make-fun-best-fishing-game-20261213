// fight.js — tension, surges and stamina. Hold to reel, ease off on a run.
import { VIEW, ANGLER, tensionLimit, reelSpeed } from './config.js';
import { say, showBanner, addParticles, addRipple, advancePhase } from './state.js';
import { sfx } from './audio.js';
import { recordCatch } from './shop-and-log.js';

export function startFight(s, species, perfect) {
  const kg = Math.round(s.rng.range(species.kg[0], species.kg[1]) * 10) / 10;
  s.mode = 'fight'; s.perfect = perfect;
  s.fight = {
    species, kg, dist: Math.max(14, (s.castX - ANGLER.x) / 22), // metres out
    tension: perfect ? 34 : 48, stamina: 100, slackT: 0, reelHeld: false,
    surgeT: s.rng.range(0.8, 1.6), surging: 0, leapT: 0, fishX: s.castX,
    fishY: VIEW.waterY + 90, phase: s.rng.range(0, 6.28), clickT: 0,
  };
  sfx.hook(); sfx.splash();
  addParticles(s, s.castX, VIEW.waterY + 2, 26, '#eafaf6', 180);
  say(s, (perfect ? 'PERFECT HOOK! ' : 'Hooked! ') + species.name +
    ' — hold to reel, release when it runs!');
}
const SURGE = { calm: [0.5, 1.4], runner: [1.5, 0.8], jumper: [1.1, 1.0],
  diver: [1.25, 1.15], heavy: [0.9, 1.7] }; // [power, seconds]
export function updateFight(s, dt) {
  const f = s.fight; if (!f) return;
  const [surgePow, surgeLen] = SURGE[f.species.behaviour];
  f.phase += dt * 3;
  f.surgeT -= dt;
  if (f.surgeT <= 0 && f.surging <= 0) {
    f.surging = surgeLen * s.rng.range(0.8, 1.25);
    f.surgeT = s.rng.range(1.4, 2.6) / (0.5 + f.stamina / 130);
    if (f.species.behaviour === 'jumper') { f.leapT = 0.85; sfx.splash(); }
    say(s, f.species.behaviour === 'jumper' ? 'It leaps — ease off!'
      : f.species.behaviour === 'diver' ? 'It dives deep — ease off!'
      : 'It runs! Release the line!');
  }
  if (f.surging > 0) f.surging -= dt;
  if (f.leapT > 0) f.leapT -= dt;
  const running = f.surging > 0;
  // Tension: reeling against a run spikes it; resting lets it bleed off.
  if (f.reelHeld) {
    f.tension += dt * (running ? 44 * surgePow * f.species.strength : 27);
    f.dist -= dt * (running ? 0.7 : 5.4) * reelSpeed(s) * (1.25 - f.stamina / 220);
    f.stamina -= dt * (running ? 3.5 : 8.5);
    f.clickT -= dt; if (f.clickT <= 0) { f.clickT = 0.09; sfx.reel(); }
  } else {
    f.tension -= dt * 19;
    f.dist += dt * (running ? 3.4 * surgePow : 0.55);
    f.stamina -= dt * (running ? 6.5 : 1.2); // a run tires the fish too
  }
  f.tension = Math.max(0, f.tension);
  f.stamina = Math.max(0, f.stamina);
  if (f.tension < 7) f.slackT += dt; else f.slackT = Math.max(0, f.slackT - dt * 3);
  // Fish position follows distance; leaps arc out of the water.
  const targetX = ANGLER.x + 90 + f.dist * 21;
  f.fishX += (Math.min(VIEW.sceneW - 40, targetX) - f.fishX) * Math.min(1, dt * 5);
  const baseY = f.species.behaviour === 'diver' && running ? VIEW.waterY + 190
    : VIEW.waterY + 78 + Math.sin(f.phase) * 16;
  f.fishY = f.leapT > 0
    ? VIEW.waterY - Math.sin((0.85 - f.leapT) / 0.85 * Math.PI) * 128
    : baseY;
  if (f.leapT > 0 && Math.random() < 0.5)
    addParticles(s, f.fishX, VIEW.waterY + 2, 2, '#eafaf6', 110);
  if (f.tension >= tensionLimit(s)) return loseFish(s, 'snap');
  if (f.slackT > 3.4) return loseFish(s, 'slack');
  if (f.dist <= 2.2) return landFish(s);
  if (f.dist > 46) return loseFish(s, 'run');
}

function landFish(s) {
  const f = s.fight;
  const coins = Math.max(2, Math.round(f.kg * f.species.value * (s.perfect ? 1.25 : 1)));
  s.mode = 'landed'; s.landed = { species: f.species, kg: f.kg, coins, t: 0 };
  s.fight = null; s.bobber = null;
  recordCatch(s, f.species, f.kg, coins);
  sfx.caught(); sfx.coin();
  addParticles(s, 300, VIEW.waterY - 30, 34, '#ffd98a', 200);
  showBanner(s, f.species.name + '  ·  ' + f.kg.toFixed(1) + ' kg',
    '+' + coins + ' coins' + (s.perfect ? '  (perfect hook bonus)' : '') +
    '   ·   ' + f.species.rarity.toUpperCase());
  const phase = advancePhase(s);
  say(s, 'Landed! The light shifts to ' + phase.name + ' — different fish feed now.');
}
function loseFish(s, why) {
  const name = s.fight ? s.fight.species.name : 'It';
  s.mode = 'idle'; s.fight = null; s.bobber = null; s.shake = 7;
  if (why === 'snap') { sfx.snap(); showBanner(s, 'LINE SNAPPED!', name + ' broke free — ease off during a run.'); }
  if (why === 'slack') showBanner(s, 'IT SHOOK THE HOOK', 'Too much slack — keep gentle tension on.');
  if (why === 'run') showBanner(s, 'IT RAN TOO FAR', name + ' is gone into the deep.');
  sfx.splash();
  advancePhase(s);
  say(s, 'Lost it. The light shifts — cast again, or try another spot (1/2/3).');
}
export function updateLanded(s, dt) {
  if (!s.landed) return;
  s.landed.t += dt;
  if (s.landed.t > 2.4) { s.landed = null; s.mode = 'idle'; }
}
export function tensionState(s) {
  if (!s.fight) return null;
  const frac = s.fight.tension / tensionLimit(s);
  return { frac, danger: frac > 0.78, slack: s.fight.tension < 9 };
}
