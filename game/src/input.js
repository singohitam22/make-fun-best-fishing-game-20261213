// input.js — keyboard and mouse, one "action" verb: press and release.
import { VIEW } from './config.js';
import { say, endDay } from './state.js';
import { startCharge, releaseCast, tryHook, cancelCast } from './cast-and-bite.js';
import { startFight } from './fight.js';
import { buyGear } from './shop-and-log.js';
import { buttons } from './render-ui.js';
import { toggleMute, sfx } from './audio.js';

export function pressAction(s) {
  if (s.mode === 'idle') startCharge(s);
  else if (s.mode === 'waiting') {
    const r = tryHook(s);
    if (r && typeof r === 'object') startFight(s, r.species, r.perfect);
  } else if (s.mode === 'fight' && s.fight) s.fight.reelHeld = true;
}
export function releaseAction(s) {
  if (s.mode === 'power') releaseCast(s);
  else if (s.mode === 'fight' && s.fight) s.fight.reelHeld = false;
}
export function chooseSpot(s, i) {
  if (s.mode === 'fight' || s.mode === 'flying') return;
  if (s.spotIdx === i) return;
  s.spotIdx = i; cancelCast(s);
  const names = ['Reed Shallows — quick small fish', 'Sunken Jetty — bold jumpers',
    'Lantern Deep — heavy, rare, patient'];
  say(s, names[i] + '. Cast when ready.');
}
export function pressEndDay(s) {
  if (s.mode === 'fight') { say(s, 'Land or lose this fish first!'); return; }
  if (s.mode === 'dayend') {
    const met = endDay(s);
    sfx.dayEnd();
    say(s, `Day ${s.day} dawns${met ? ' — yesterday beat its target!' : ''} Target: ${s.target} coins.`);
  } else {
    s.mode = 'dayend'; s.wait = null; s.bobber = null; sfx.dayEnd();
  }
}

function canvasPos(canvas, ev) {
  const r = canvas.getBoundingClientRect();
  return { x: (ev.clientX - r.left) * VIEW.w / r.width,
           y: (ev.clientY - r.top) * VIEW.h / r.height };
}
function hitButton(p) {
  return buttons.find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
}
export function attachInput(canvas, s) {
  let pointerDown = false;
  canvas.addEventListener('pointerdown', (ev) => {
    ev.preventDefault();
    const p = canvasPos(canvas, ev);
    const b = hitButton(p);
    if (b) {
      if (b.id.startsWith('spot')) chooseSpot(s, Number(b.id.slice(4)));
      else if (b.id.startsWith('buy:')) buyGear(s, b.id.slice(4));
      else if (b.id === 'endday') pressEndDay(s);
      return;
    }
    if (p.x < VIEW.sceneW) { pointerDown = true; pressAction(s); }
  });
  const release = () => { if (pointerDown) { pointerDown = false; releaseAction(s); } };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointerleave', release);
  window.addEventListener('keydown', (ev) => {
    if (ev.repeat) return;
    if (ev.code === 'Space') { ev.preventDefault(); pressAction(s); }
    else if (ev.key >= '1' && ev.key <= '3') chooseSpot(s, Number(ev.key) - 1);
    else if (ev.key === 'h' || ev.key === 'H') s.help = !s.help;
    else if (ev.key === 'm' || ev.key === 'M') say(s, toggleMute() ? 'Sound off.' : 'Sound on.');
    else if (ev.key === 'n' || ev.key === 'N') pressEndDay(s);
    else if (ev.key === 'r' || ev.key === 'R') cancelCast(s);
  });
  window.addEventListener('keyup', (ev) => {
    if (ev.code === 'Space') { ev.preventDefault(); releaseAction(s); }
  });
}
