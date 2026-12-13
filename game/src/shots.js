// shots.js — deterministic staged states for screenshots (?shot=cover&seed=1).
import { SPECIES, VIEW } from './config.js';
import { recordCatch } from './shop-and-log.js';
import { addParticles, addRipple } from './state.js';

const byId = (id) => SPECIES.find((f) => f.id === id);
function seedLog(s, rows) {
  s.log = []; s.caughtToday = 0; s.dayWorth = 0; s.coins = 40;
  for (const [id, kg] of [...rows].reverse()) {
    const sp = byId(id);
    recordCatch(s, sp, kg, Math.round(kg * sp.value));
  }
}
function stageFight(s, id, kg, opts) {
  const sp = byId(id);
  s.mode = 'fight'; s.castX = opts.fishX;
  s.fight = { species: sp, kg, dist: opts.dist, tension: opts.tension,
    stamina: opts.stamina, slackT: 0, reelHeld: opts.reelHeld,
    surgeT: 9, surging: opts.surging || 0, leapT: opts.leapT || 0,
    fishX: opts.fishX, fishY: opts.fishY, phase: 1.2, clickT: 0 };
  s.bobber = null; s.wait = null;
}
export function applyShot(s, name) {
  s.frozen = true; s.t = 4.2;
  if (name === 'cover') {
    s.spotIdx = 2; s.phaseIdx = 2; s.weatherIdx = 0; s.day = 2; s.target = 192;
    s.gear = { rod: 1, bait: 1, line: 1, reel: 0 };
    seedLog(s, [['trout', 1.9], ['perch', 1.2], ['koi', 1.6], ['cat', 3.8], ['dace', 0.7]]);
    s.coins = 214;
    stageFight(s, 'trout', 2.1, { fishX: 618, fishY: VIEW.waterY - 96, dist: 15,
      tension: 74, stamina: 46, reelHeld: true, leapT: 0.42 });
    s.message = 'Hooked! Cinder Trout leaps — hold to reel, ease off on the run!';
    addParticles(s, 618, VIEW.waterY + 2, 30, '#eafaf6', 190);
    addRipple(s, 618, VIEW.waterY + 8, true);
  } else if (name === 'bite') {
    s.spotIdx = 0; s.phaseIdx = 0; s.weatherIdx = 1; s.day = 1; s.target = 120;
    seedLog(s, [['minnow', 0.4], ['perch', 1.1], ['dace', 0.6]]);
    s.coins = 96; s.mode = 'waiting'; s.castX = 640;
    s.bobber = { x: 640, y: VIEW.waterY + 6 };
    s.wait = { species: byId('perch'), stage: 'bite', t: 0.12, approachFor: 2,
      nibblesLeft: 0, nibbleFor: 0, gapFor: 0, biteFor: 0.95,
      shadowX: 648, shadowY: VIEW.waterY + 66, bobDip: 1 };
    s.message = 'BITE! Strike now — SPACE or click!';
    addRipple(s, 640, VIEW.waterY + 8, true);
    addParticles(s, 640, VIEW.waterY + 2, 16, '#eafaf6', 130);
  }
}

export function applyShot2(s, name) {
  if (name === 'fight') {
    s.spotIdx = 1; s.phaseIdx = 3; s.weatherIdx = 2; s.day = 3; s.target = 290;
    s.gear = { rod: 2, bait: 1, line: 2, reel: 1 };
    seedLog(s, [['pike', 2.8], ['trout', 1.7], ['cat', 4.4], ['perch', 1.3]]);
    s.coins = 168;
    stageFight(s, 'cat', 4.9, { fishX: 700, fishY: VIEW.waterY + 118, dist: 24,
      tension: 134, stamina: 63, reelHeld: false, surging: 1.1 });
    s.message = 'It runs! Release the line — tension is about to snap it!';
    addParticles(s, 700, VIEW.waterY + 4, 22, '#cfe8f2', 160);
    addRipple(s, 700, VIEW.waterY + 10, true);
  } else if (name === 'shop') {
    s.spotIdx = 1; s.phaseIdx = 1; s.weatherIdx = 0; s.day = 2; s.target = 192;
    s.gear = { rod: 2, bait: 2, line: 1, reel: 1 };
    seedLog(s, [['koi', 1.9], ['pike', 2.4], ['trout', 1.5], ['perch', 0.9], ['minnow', 0.4]]);
    s.coins = 342; s.mode = 'waiting'; s.castX = 688;
    s.bobber = { x: 688, y: VIEW.waterY + 6 };
    s.wait = { species: byId('trout'), stage: 'approach', t: 1, approachFor: 3,
      nibblesLeft: 1, nibbleFor: 0, gapFor: 0, biteFor: 0,
      shadowX: 738, shadowY: VIEW.waterY + 84, bobDip: 0 };
    s.message = 'Gear bought, line out at Sunken Jetty — a shadow circles in…';
    addRipple(s, 688, VIEW.waterY + 8, true);
  }
}
