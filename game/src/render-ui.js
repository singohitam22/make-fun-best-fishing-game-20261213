// render-ui.js — HUD, meters, the catch log and the shop panel (right side).
import { VIEW, SPOTS, GEAR } from './config.js';
import { spotOf, phaseOf, weatherOf } from './state.js';
import { gearCost, daySummary } from './shop-and-log.js';
import { tensionState } from './fight.js';
import { isMuted } from './audio.js';

export const PANEL_X = VIEW.sceneW;
export const buttons = []; // rebuilt each frame: {id,x,y,w,h}
function panel(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill();
}
export function text(ctx, str, x, y, size, color = '#f4ead2', align = 'left', bold = true) {
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.font = `${bold ? '700' : '400'} ${size}px Georgia, serif`;
  ctx.fillText(str, x, y);
}
function meter(ctx, x, y, w, h, frac, zones, label) {
  panel(ctx, x - 4, y - 4, w + 8, h + 8, 'rgba(10,16,28,0.72)');
  let acc = 0;
  for (const [to, color] of zones) {
    ctx.fillStyle = color;
    ctx.fillRect(x + acc * w, y, (to - acc) * w, h); acc = to;
  }
  const mx = x + Math.max(0, Math.min(1, frac)) * w;
  ctx.fillStyle = '#fff'; ctx.fillRect(mx - 3, y - 6, 6, h + 12);
  ctx.strokeStyle = '#101623'; ctx.lineWidth = 2; ctx.strokeRect(mx - 3, y - 6, 6, h + 12);
  text(ctx, label, x + w / 2, y - 20, 21, '#fff', 'center');
}
export function drawHud(ctx, s) {
  // Spot tabs, top-left over the sky.
  SPOTS.forEach((spot, i) => {
    const x = 16 + i * 196, y = 14, w = 186, h = 44;
    const active = i === s.spotIdx;
    panel(ctx, x, y, w, h, active ? 'rgba(255,196,96,0.94)' : 'rgba(12,20,34,0.66)');
    text(ctx, `${spot.key}  ${spot.name}`, x + w / 2, y + h / 2 + 1, 19,
      active ? '#2c1e10' : '#e8eef2', 'center');
    buttons.push({ id: 'spot' + i, x, y, w, h });
  });
  // Phase + weather pill, top-right of the scene.
  panel(ctx, VIEW.sceneW - 252, 14, 236, 44, 'rgba(12,20,34,0.66)');
  text(ctx, `${phaseOf(s).name} · ${weatherOf(s).name}`, VIEW.sceneW - 134, 37, 21, '#ffe2a8', 'center');
  // Contextual big meter low over the water.
  if (s.mode === 'power') {
    meter(ctx, 300, 692, 420, 26, s.power,
      [[0.45, '#57b06a'], [0.78, '#e8b64c'], [1, '#d9534f']],
      'CAST POWER — release to throw!');
  } else if (s.mode === 'fight' && s.fight) {
    const ts = tensionState(s);
    meter(ctx, 270, 642, 470, 28, ts.frac,
      [[0.12, '#4a7fb5'], [0.72, '#57b06a'], [0.88, '#e8b64c'], [1, '#d9534f']],
      ts.danger ? 'TENSION — RELEASE! IT WILL SNAP!' : ts.slack ? 'TOO SLACK — REEL GENTLY!' : 'LINE TENSION');
    const f = s.fight;
    panel(ctx, 270, 682, 470, 38, 'rgba(12,20,34,0.72)');
    text(ctx, `${f.species.name} · ${f.kg.toFixed(1)} kg`, 286, 702, 20, '#fff');
    text(ctx, `${f.dist.toFixed(0)} m out`, 724, 702, 20, '#ffe2a8', 'right');
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(548, 697, 84, 10);
    ctx.fillStyle = '#7fd4a8'; ctx.fillRect(548, 697, 84 * f.stamina / 100, 10);
    text(ctx, 'stamina', 590, 688, 12, '#cfe8d8', 'center', false);
  } else if (s.mode === 'waiting' && s.wait && s.wait.stage === 'bite') {
    panel(ctx, 330, 668, 340, 62, 'rgba(217,83,79,0.94)');
    text(ctx, 'BITE!  STRIKE NOW!', 500, 700, 32, '#fff', 'center');
  }
  // Message ribbon + control hints along the bottom of the scene.
  panel(ctx, 14, VIEW.h - 74, VIEW.sceneW - 28, 60, 'rgba(10,16,28,0.78)');
  text(ctx, s.message, VIEW.sceneW / 2, VIEW.h - 54, 21, '#f7ecd2', 'center');
  text(ctx, 'SPACE / click: cast · hook · reel   ·   1/2/3: spot   ·   H: help   ·   M: sound ' +
    (isMuted() ? 'off' : 'on'), VIEW.sceneW / 2, VIEW.h - 28, 16, '#a9bfd2', 'center', false);
  if (s.banner) drawBanner(ctx, s);
  if (s.help) drawHelp(ctx);
  if (s.mode === 'dayend') drawDayEnd(ctx, s);
}
function drawBanner(ctx, s) {
  const a = Math.min(1, s.bannerT * 4) * (s.bannerT > 2.1 ? Math.max(0, (2.6 - s.bannerT) / 0.5) : 1);
  ctx.globalAlpha = a;
  panel(ctx, 190, 120, 520, 104, 'rgba(16,24,40,0.88)');
  ctx.strokeStyle = '#ffca6a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(190, 120, 520, 104, 14); ctx.stroke();
  text(ctx, s.banner.title, 450, 156, 34, '#ffd98a', 'center');
  text(ctx, s.banner.sub, 450, 196, 20, '#f4ead2', 'center', false);
  ctx.globalAlpha = 1;
}

// The right-hand ledger: caught count, coins, day target, log, then the shop.
export function drawSidePanel(ctx, s) {
  buttons.length = 0;
  const x = PANEL_X, w = VIEW.w - PANEL_X;
  const g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, '#1d2739'); g.addColorStop(1, '#141c2c');
  ctx.fillStyle = g; ctx.fillRect(x, 0, w, VIEW.h);
  ctx.fillStyle = '#ffca6a'; ctx.fillRect(x, 0, 4, VIEW.h);
  text(ctx, 'LANTERNMERE', x + w / 2, 34, 30, '#ffd98a', 'center');
  text(ctx, '— one last cast —', x + w / 2, 62, 16, '#9fb4c8', 'center', false);
  panel(ctx, x + 18, 78, w - 36, 96, 'rgba(255,255,255,0.06)');
  text(ctx, `Day ${s.day} · ${phaseOf(s).name} · ${weatherOf(s).name}`, x + w / 2, 98, 19, '#cfe0ee', 'center');
  text(ctx, `Caught: ${s.caughtToday}`, x + 36, 134, 34, '#fff');
  text(ctx, `${s.coins} coins`, x + w - 36, 134, 30, '#ffd98a', 'right');
  const sum = daySummary(s);
  text(ctx, `Day's worth: ${sum.worth} / ${sum.target}`, x + 36, 162, 18,
    sum.met ? '#7fd4a8' : '#cfe0ee');
  if (sum.met) text(ctx, 'TARGET ✓', x + w - 36, 162, 17, '#7fd4a8', 'right');
  // Catch log — what the day was worth, fish by fish.
  text(ctx, "TODAY'S CATCH LOG", x + 24, 198, 18, '#ffca6a');
  if (!s.log.length)
    text(ctx, 'Nothing yet — the lake is waiting.', x + 24, 228, 17, '#8fa5ba', 'left', false);
  s.log.slice(0, 5).forEach((e, i) => {
    const y = 228 + i * 34;
    panel(ctx, x + 18, y - 15, w - 36, 30, i % 2 ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.07)');
    text(ctx, e.name, x + 30, y + 1, 18, rarityColor(e.rarity));
    text(ctx, `${e.kg.toFixed(1)} kg`, x + w - 118, y + 1, 17, '#cfe0ee', 'right');
    text(ctx, `+${e.coins}`, x + w - 30, y + 1, 19, '#ffd98a', 'right');
  });
  // Shop: gear that visibly changes the next cast and fight.
  const shopY = 418;
  text(ctx, 'TACKLE SHOP', x + 24, shopY, 18, '#ffca6a');
  text(ctx, 'click to buy', x + w - 24, shopY, 15, '#8fa5ba', 'right', false);
  GEAR.forEach((gear, i) => {
    const y = shopY + 18 + i * 62, bh = 54;
    const cost = gearCost(s, gear), lvl = s.gear[gear.id];
    const afford = cost !== null && s.coins >= cost;
    panel(ctx, x + 18, y, w - 36, bh, afford ? 'rgba(255,202,106,0.16)' : 'rgba(255,255,255,0.05)');
    if (afford) { ctx.strokeStyle = 'rgba(255,202,106,0.65)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(x + 18, y, w - 36, bh, 12); ctx.stroke(); }
    text(ctx, gear.name, x + 32, y + 17, 20, '#fff');
    for (let p = 0; p < gear.max; p++) {
      ctx.fillStyle = p < lvl ? '#ffca6a' : 'rgba(255,255,255,0.22)';
      ctx.beginPath(); ctx.arc(x + 196 + p * 20, y + 17, 6.5, 0, 6.29); ctx.fill();
    }
    text(ctx, cost === null ? 'MAX' : `${cost}c`, x + w - 32, y + 17, 20,
      cost === null ? '#7fd4a8' : afford ? '#ffd98a' : '#77879a', 'right');
    text(ctx, gear.effect, x + 32, y + 40, 15.5, '#9fb4c8', 'left', false);
    buttons.push({ id: 'buy:' + gear.id, x: x + 18, y, w: w - 36, h: bh });
  });
  const by = shopY + 18 + GEAR.length * 62 + 8;
  panel(ctx, x + 18, by, w - 36, 48, 'rgba(87,176,106,0.85)');
  text(ctx, s.mode === 'dayend' ? 'Start next day ▸' : 'End day · sleep ▸',
    x + w / 2, by + 25, 21, '#0e2413', 'center');
  buttons.push({ id: 'endday', x: x + 18, y: by, w: w - 36, h: 48 });
  text(ctx, `${spotOf(s).name}: ${spotOf(s).blurb}`, x + w / 2, VIEW.h - 20, 14.5,
    '#8fa5ba', 'center', false);
}
function rarityColor(r) {
  return { common: '#e8eef2', uncommon: '#9fd8a8', rare: '#8fc7ff',
    epic: '#d3a6ff', legendary: '#ffd98a' }[r] || '#fff';
}
function drawHelp(ctx) {
  panel(ctx, 120, 90, 660, 520, 'rgba(12,18,30,0.94)');
  ctx.strokeStyle = '#ffca6a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(120, 90, 660, 520, 16); ctx.stroke();
  text(ctx, 'How to fish Lanternmere', 450, 132, 32, '#ffd98a', 'center');
  const lines = [
    'HOLD Space / mouse — charge the cast. RELEASE to throw.',
    'Farther casts reach deeper water and rarer fish.',
    'Watch the shadow. A small dip is a nibble — a tease.',
    'When the bobber sinks and “!” flashes, STRIKE at once.',
    'Strike fast for a PERFECT HOOK (+25% coins).',
    'FIGHT: hold to reel, release when the fish runs or leaps.',
    'Tension in the red snaps the line; too slack shakes it free.',
    'Spots (1/2/3) and time of day change which fish feed.',
    'Sell the day in the log, buy gear, beat the day target.',
    'Rain and breeze make fish bolder. Night hides the rarest.',
  ];
  lines.forEach((l, i) => text(ctx, l, 450, 186 + i * 40, 20.5, '#f4ead2', 'center', false));
  text(ctx, 'H to close', 450, 578, 18, '#9fb4c8', 'center', false);
}
function drawDayEnd(ctx, s) {
  const sum = daySummary(s);
  panel(ctx, 170, 170, 560, 330, 'rgba(12,18,30,0.94)');
  ctx.strokeStyle = '#ffca6a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(170, 170, 560, 330, 16); ctx.stroke();
  text(ctx, `Day ${s.day} is done`, 450, 222, 38, '#ffd98a', 'center');
  text(ctx, `Caught ${sum.caught} fish · worth ${sum.worth} coins`, 450, 278, 24, '#fff', 'center');
  text(ctx, sum.met ? `Target ${sum.target} beaten — the lanterns approve.`
    : `Target was ${sum.target}. The lake keeps its secrets.`, 450, 320, 20, '#cfe0ee', 'center', false);
  text(ctx, `Best fish of the day: ${sum.best} coins`, 450, 362, 20, '#cfe0ee', 'center', false);
  text(ctx, 'Press N or “Start next day”', 450, 438, 22, '#7fd4a8', 'center');
}
