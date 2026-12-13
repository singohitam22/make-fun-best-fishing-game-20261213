// shop-and-log.js — the day's ledger and the gear that changes the fishing.
import { GEAR } from './config.js';
import { say } from './state.js';
import { sfx } from './audio.js';

export function recordCatch(s, species, kg, coins) {
  s.coins += coins; s.dayWorth += coins;
  s.caughtToday += 1; s.caughtTotal += 1;
  s.log.unshift({ name: species.name, kg, coins, rarity: species.rarity });
  if (s.log.length > 7) s.log.length = 7;
}
export function gearCost(s, gear) {
  const lvl = s.gear[gear.id];
  return lvl >= gear.max ? null : gear.costs[lvl];
}
export function buyGear(s, gearId) {
  const gear = GEAR.find((g) => g.id === gearId);
  if (!gear) return false;
  const cost = gearCost(s, gear);
  if (cost === null) { say(s, gear.name + ' is already the finest on the lake.'); return false; }
  if (s.coins < cost) { say(s, 'Not enough coins for ' + gear.name + ' — land a few more fish.'); return false; }
  s.coins -= cost; s.gear[gearId] += 1;
  sfx.coin();
  say(s, gear.name + ' upgraded to level ' + s.gear[gearId] + ': ' + gear.effect + '.');
  return true;
}
export function daySummary(s) {
  return {
    worth: s.dayWorth, target: s.target, met: s.dayWorth >= s.target,
    caught: s.caughtToday, best: s.log.reduce((b, e) => Math.max(b, e.coins), 0),
  };
}
export function bestCatch(s) {
  return s.log.reduce((b, e) => (!b || e.coins > b.coins ? e : b), null);
}
