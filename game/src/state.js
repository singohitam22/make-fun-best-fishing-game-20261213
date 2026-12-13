// state.js — the whole lake in one object: day, coins, log, gear, the fight.
import { SPOTS, PHASES, WEATHERS } from './config.js';
import { makeRng } from './rng.js';

export function newGame(seed) {
  return {
    rng: makeRng(seed), t: 0, mode: 'idle', // idle|power|flying|waiting|fight|landed|dayend
    day: 1, phaseIdx: 0, spotIdx: 0, weatherIdx: 0,
    coins: 40, caughtToday: 0, caughtTotal: 0, dayWorth: 0,
    target: 120, log: [], message: 'Hold SPACE or press the lake to charge your cast.',
    messageT: 0, help: false, frozen: false,
    gear: { rod: 0, bait: 0, line: 0, reel: 0 },
    power: 0, powerDir: 1, castX: 0, bobber: null, flyT: 0,
    wait: null, fight: null, landed: null, particles: [], ripples: [],
    banner: null, bannerT: 0, shake: 0, perfect: false,
  };
}
export const spotOf = (s) => SPOTS[s.spotIdx];
export const phaseOf = (s) => PHASES[s.phaseIdx];
export const weatherOf = (s) => WEATHERS[s.weatherIdx];
export function say(s, text) { s.message = text; s.messageT = 0; }
export function showBanner(s, title, sub) { s.banner = { title, sub }; s.bannerT = 0; }

// Time moves when you fish: every landed or lost fish advances the phase,
// and ending the day rolls weather, raises the target and clears the log.
export function advancePhase(s) {
  s.phaseIdx = (s.phaseIdx + 1) % PHASES.length;
  return PHASES[s.phaseIdx];
}
export function endDay(s) {
  const met = s.dayWorth >= s.target;
  s.day += 1; s.phaseIdx = 0; s.caughtToday = 0; s.dayWorth = 0; s.log = [];
  s.weatherIdx = s.rng.int(0, WEATHERS.length - 1);
  s.target = Math.round(s.target * 1.35 + 30);
  s.mode = 'idle'; s.fight = null; s.wait = null; s.bobber = null; s.landed = null;
  return met;
}
export function addParticles(s, x, y, n, color, spread = 130) {
  for (let i = 0; i < n; i++) {
    const a = s.rng.range(-Math.PI, 0), v = s.rng.range(40, spread);
    s.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60,
      life: s.rng.range(0.35, 0.8), age: 0, color, r: s.rng.range(1.6, 3.6) });
  }
}
export function addRipple(s, x, y, big = false) {
  s.ripples.push({ x, y, r: big ? 10 : 4, age: 0, life: big ? 1.6 : 1.0 });
}
export function stepFx(s, dt) {
  for (const p of s.particles) { p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; }
  s.particles = s.particles.filter((p) => p.age < p.life);
  for (const r of s.ripples) { r.age += dt; r.r += 46 * dt; }
  s.ripples = s.ripples.filter((r) => r.age < r.life);
  if (s.banner) { s.bannerT += dt; if (s.bannerT > 2.6) s.banner = null; }
  s.messageT += dt; s.shake = Math.max(0, s.shake - dt * 26);
}
