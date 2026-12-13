// main.js — Lanternmere's heartbeat: update the lake, draw the frame.
import { VIEW } from './config.js';
import { newGame, stepFx } from './state.js';
import { seedFromQuery } from './rng.js';
import { updateCharge, updateFlight, updateWait } from './cast-and-bite.js';
import { updateFight, updateLanded } from './fight.js';
import { drawSky } from './render-sky.js';
import { drawWater, drawSpotProps, drawDockAndAngler, drawLineAndFish } from './render-water.js';
import { drawHud, drawSidePanel } from './render-ui.js';
import { attachInput } from './input.js';
import { applyShot, applyShot2 } from './shots.js';

const canvas = document.getElementById('lake');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const state = newGame(seedFromQuery());
const shot = params.get('shot');
if (shot) { applyShot(state, shot); applyShot2(state, shot); }
attachInput(canvas, state);

export function update(s, dt) {
  s.t += dt;
  if (s.mode === 'power') updateCharge(s, dt);
  else if (s.mode === 'flying') updateFlight(s, dt);
  else if (s.mode === 'waiting') updateWait(s, dt);
  else if (s.mode === 'fight') updateFight(s, dt);
  else if (s.mode === 'landed') updateLanded(s, dt);
  stepFx(s, dt);
}
export function draw(ctx2, s) {
  ctx2.save();
  if (s.shake > 0) ctx2.translate((Math.random() - 0.5) * s.shake, (Math.random() - 0.5) * s.shake);
  drawSky(ctx2, s);
  drawWater(ctx2, s);
  drawSpotProps(ctx2, s);
  const tip = drawDockAndAngler(ctx2, s);
  drawLineAndFish(ctx2, s, tip);
  ctx2.restore();
  drawSidePanel(ctx2, s);
  drawHud(ctx2, s);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!state.frozen) update(state, dt);
  draw(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
