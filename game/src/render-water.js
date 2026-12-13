// render-water.js — the lake surface, dock, angler, rod, line and bobber.
import { VIEW, ANGLER } from './config.js';
import { spotOf, phaseOf } from './state.js';
import { drawFish, drawShadow, fishLength } from './render-fish.js';

export function drawWater(ctx, s) {
  const W = VIEW.sceneW, y0 = VIEW.waterY, ph = phaseOf(s);
  const deep = s.spotIdx === 2 ? 0.75 : s.spotIdx === 1 ? 0.9 : 1;
  const g = ctx.createLinearGradient(0, y0, 0, VIEW.h);
  const top = ph.id === 'night' ? '#16324e' : ph.id === 'dusk' ? '#7d5a63' : '#3f9db4';
  const bot = ph.id === 'night' ? '#081726' : ph.id === 'dusk' ? '#274b5e' : '#1c5f74';
  g.addColorStop(0, top); g.addColorStop(0.25, spotOf(s).tint); g.addColorStop(1, bot);
  ctx.fillStyle = g; ctx.fillRect(0, y0, W, VIEW.h - y0);
  ctx.fillStyle = `rgba(6,20,34,${0.35 * (1 - deep) + 0.12})`;
  ctx.fillRect(0, y0 + 190, W, VIEW.h - y0 - 190);
  // Sun / moon glitter path.
  const sunX = ph.id === 'dawn' ? 700 : ph.id === 'dusk' ? 640 : 720;
  ctx.fillStyle = ph.id === 'night' ? 'rgba(220,232,255,0.5)' : 'rgba(255,226,160,0.55)';
  for (let i = 0; i < 46; i++) {
    const yy = y0 + 8 + i * 7.4;
    const spread = 14 + i * 2.6;
    const x = sunX + Math.sin(i * 12.9 + s.t * 1.6) * spread;
    ctx.globalAlpha = 0.08 + 0.26 * Math.abs(Math.sin(i * 3.7 + s.t * 2.2));
    ctx.fillRect(x - (6 + i * 0.7), yy, 12 + i * 1.4, 2.4);
  }
  ctx.globalAlpha = 1;
  // Moving surface ripples.
  ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 1.8;
  for (let i = 0; i < 34; i++) {
    const x = ((i * 173 + s.t * (14 + (i % 5) * 5)) % (W + 90)) - 45;
    const y = y0 + 12 + ((i * 47) % 300);
    const len = 22 + (i % 4) * 14;
    ctx.globalAlpha = 0.1 + 0.22 * Math.abs(Math.sin(s.t * 1.8 + i));
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + len / 2, y - 3, x + len, y); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  drawUnderwater(ctx, s);
  for (const r of s.ripples) {
    ctx.strokeStyle = `rgba(255,255,255,${0.55 * (1 - r.age / r.life)})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.3, 0, 0, 6.29); ctx.stroke();
  }
}
function drawUnderwater(ctx, s) {
  const y0 = VIEW.waterY;
  // Weed beds and rocks on the lake bed.
  for (let i = 0; i < 22; i++) {
    const x = 30 + i * 41 + ((i * 29) % 19);
    const hgt = 46 + ((i * 43) % 70);
    ctx.strokeStyle = 'rgba(38,110,84,0.75)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, VIEW.h - 6);
    ctx.quadraticCurveTo(x + Math.sin(s.t * 1.4 + i) * 12, VIEW.h - hgt * 0.6,
      x + Math.sin(s.t * 1.4 + i * 1.3) * 18, VIEW.h - hgt); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(52,66,74,0.9)';
  for (const [x, r] of [[420, 34], [610, 46], [790, 38], [250, 26]]) {
    ctx.beginPath(); ctx.ellipse(x, VIEW.h - 12, r, r * 0.42, 0, Math.PI, 6.29); ctx.fill();
  }
  // Ambient little fish drifting far below the action.
  ctx.globalAlpha = 0.35; ctx.fillStyle = '#0e2a3a';
  for (let i = 0; i < 7; i++) {
    const x = ((i * 211 + s.t * (9 + i * 2)) % (VIEW.sceneW + 120)) - 60;
    const y = y0 + 150 + ((i * 67) % 150) + Math.sin(s.t * 2 + i * 2) * 6;
    ctx.beginPath(); ctx.ellipse(x, y, 17, 6, 0, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + 15, y); ctx.lineTo(x + 26, y - 7); ctx.lineTo(x + 26, y + 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (s.wait) drawShadow(ctx, s.wait.species, s.wait.shadowX, s.wait.shadowY, s.t);
}

// Spot props, the dock, the angler and everything tied to the line.
export function drawSpotProps(ctx, s) {
  const y0 = VIEW.waterY;
  if (s.spotIdx === 0) { // Reed Shallows: cattails both sides
    for (let i = 0; i < 16; i++) {
      const x = 330 + i * 36 + ((i * 31) % 15), h = 66 + ((i * 41) % 54);
      ctx.strokeStyle = 'rgba(52,116,72,0.95)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y0 + 26);
      ctx.quadraticCurveTo(x + Math.sin(s.t * 1.6 + i) * 7, y0 - h * 0.5, x + Math.sin(s.t * 1.6 + i * 1.4) * 11, y0 - h);
      ctx.stroke();
      if (i % 3 === 0) { ctx.fillStyle = '#6e4a2a';
        ctx.beginPath(); ctx.ellipse(x + Math.sin(s.t * 1.6 + i * 1.4) * 11, y0 - h + 12, 5, 15, 0, 0, 6.29); ctx.fill(); }
    }
  } else if (s.spotIdx === 1) { // Sunken Jetty: broken posts and a rowboat
    ctx.fillStyle = '#4a3826';
    for (const [x, h, lean] of [[430, 92, -6], [520, 64, 5], [640, 104, -3], [770, 72, 7]]) {
      ctx.save(); ctx.translate(x, y0 + 30); ctx.rotate(lean * 0.01);
      ctx.fillRect(-9, -h, 18, h + 30);
      ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fillRect(-9, -h, 5, h + 30);
      ctx.restore(); ctx.fillStyle = '#4a3826';
    }
    ctx.fillRect(408, y0 - 66, 250, 13); // one surviving plank run
    drawBoat(ctx, 800, y0 + 6, s.t);
  } else { // Lantern Deep: floating lanterns on the black water
    for (let i = 0; i < 7; i++) {
      const x = 380 + i * 74 + Math.sin(s.t * 0.8 + i * 2) * 8;
      const y = y0 + 26 + (i % 3) * 34 + Math.sin(s.t * 1.7 + i) * 3;
      const g = ctx.createRadialGradient(x, y, 2, x, y, 52);
      g.addColorStop(0, 'rgba(255,196,96,0.6)'); g.addColorStop(1, 'rgba(255,196,96,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 52, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#ffca6a'; ctx.beginPath(); ctx.ellipse(x, y, 10, 8, 0, 0, 6.29); ctx.fill();
      ctx.strokeStyle = 'rgba(90,50,20,0.9)'; ctx.lineWidth = 1.6; ctx.stroke();
    }
  }
}
function drawBoat(ctx, x, y, t) {
  const bob = Math.sin(t * 1.5) * 3;
  ctx.save(); ctx.translate(x, y + bob); ctx.rotate(Math.sin(t * 1.5) * 0.02);
  ctx.fillStyle = '#6e4a2a';
  ctx.beginPath(); ctx.moveTo(-62, 0); ctx.lineTo(62, 0); ctx.lineTo(42, 26); ctx.lineTo(-40, 26);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a6238'; ctx.fillRect(-66, -7, 132, 9);
  ctx.fillStyle = '#54402a'; ctx.fillRect(-30, 2, 60, 6);
  ctx.restore();
}
export function drawDockAndAngler(ctx, s) {
  const y = VIEW.dockY;
  ctx.fillStyle = 'rgba(20,14,10,0.35)'; ctx.fillRect(0, y + 26, 330, 90); // dock shadow on water
  ctx.fillStyle = '#5d422a';
  for (const x of [26, 130, 238, 312]) ctx.fillRect(x, y + 8, 16, 96);
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = i % 2 ? '#7a5836' : '#84643e';
    ctx.fillRect(i * 48, y, 46, 15);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(0, y + 13, 336, 4);
  // Bucket of bait + a spare lantern on the dock.
  ctx.fillStyle = '#8a4a34'; ctx.beginPath();
  ctx.moveTo(56, y - 26); ctx.lineTo(92, y - 26); ctx.lineTo(86, y); ctx.lineTo(62, y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c9d6ce'; ctx.beginPath(); ctx.ellipse(74, y - 26, 18, 5, 0, 0, 6.29); ctx.fill();
  const lg = ctx.createRadialGradient(268, y - 22, 2, 268, y - 22, 44);
  lg.addColorStop(0, 'rgba(255,196,96,0.65)'); lg.addColorStop(1, 'rgba(255,196,96,0)');
  ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(268, y - 22, 44, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#ffca6a'; ctx.beginPath(); ctx.ellipse(268, y - 22, 9, 12, 0, 0, 6.29); ctx.fill();
  return drawAngler(ctx, s);
}
function drawAngler(ctx, s) {
  const { x, y } = ANGLER;
  const lean = s.mode === 'fight' ? -0.1 : s.mode === 'power' ? 0.06 + s.power * 0.1 : 0;
  ctx.save(); ctx.translate(x, y); ctx.rotate(lean);
  ctx.strokeStyle = '#33404f'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(-14, 0); ctx.stroke();   // legs
  ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(18, 0); ctx.stroke();
  ctx.strokeStyle = '#b3543e'; ctx.lineWidth = 17;                            // coat
  ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(4, -104); ctx.stroke();
  ctx.fillStyle = '#e8b48c'; ctx.beginPath(); ctx.arc(6, -122, 15, 0, 6.29); ctx.fill(); // head
  ctx.fillStyle = '#e8c96a';                                                  // straw hat
  ctx.beginPath(); ctx.ellipse(6, -132, 27, 7, -0.08, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.ellipse(6, -138, 15, 9, 0, Math.PI, 6.29); ctx.fill();
  ctx.strokeStyle = '#b3543e'; ctx.lineWidth = 11;                            // arms to rod
  ctx.beginPath(); ctx.moveTo(4, -96); ctx.lineTo(46, -78); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(4, -88); ctx.lineTo(66, -92); ctx.stroke();
  ctx.restore();
  // Rod: bends with power and with fight tension.
  const bend = s.mode === 'power' ? s.power * 46
    : s.mode === 'fight' && s.fight ? s.fight.tension * 0.55 : 8;
  const tipX = ANGLER.rodTipX, tipY = ANGLER.rodTipY + bend * 0.4;
  ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 40, y - 80);
  ctx.quadraticCurveTo(x + 130, y - 168 + bend * 0.3, tipX, tipY); ctx.stroke();
  ctx.fillStyle = '#c9a24a'; ctx.beginPath(); ctx.arc(x + 58, y - 92, 9, 0, 6.29); ctx.fill(); // reel
  return { tipX, tipY };
}
export function drawLineAndFish(ctx, s, tip) {
  const target = lineTarget(s);
  if (target) {
    const sag = s.mode === 'fight' ? Math.max(2, 26 - s.fight.tension * 0.3) : 34;
    ctx.strokeStyle = s.mode === 'fight' && s.fight.tension > 78
      ? 'rgba(255,120,110,0.95)' : 'rgba(245,248,240,0.9)';
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(tip.tipX, tip.tipY);
    ctx.quadraticCurveTo((tip.tipX + target.x) / 2, Math.max(tip.tipY, target.y) + sag,
      target.x, target.y);
    ctx.stroke();
  }
  if (s.mode === 'waiting' && s.bobber) drawBobber(ctx, s);
  if (s.mode === 'flying' && s.bobber) drawBobber(ctx, s);
  if (s.mode === 'fight' && s.fight) {
    const f = s.fight;
    const len = fishLength(f.kg, f.species) * 1.15;
    const leap = f.leapT > 0;
    ctx.save();
    if (leap) { ctx.translate(f.fishX, f.fishY); ctx.rotate(-0.65); ctx.translate(-f.fishX, -f.fishY); }
    drawFish(ctx, f.species, f.fishX, f.fishY, len, 1, s.t * 11);
    ctx.restore();
    if (f.fishY < VIEW.waterY + 30) { // splash ring where it breaks the surface
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(f.fishX, VIEW.waterY + 8, len * 0.42, 10, 0, 0, 6.29); ctx.stroke();
    }
  }
  if (s.mode === 'landed' && s.landed) {
    const bob = Math.sin(s.t * 5) * 5;
    drawFish(ctx, s.landed.species, 430, VIEW.waterY - 86 + bob,
      fishLength(s.landed.kg, s.landed.species) * 1.25, 1, s.t * 7);
  }
  for (const p of s.particles) {
    ctx.globalAlpha = 1 - p.age / p.life; ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.29); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
function lineTarget(s) {
  if (s.mode === 'fight' && s.fight)
    return { x: s.fight.fishX - fishLength(s.fight.kg, s.fight.species) * 0.55, y: s.fight.fishY };
  if ((s.mode === 'waiting' || s.mode === 'flying') && s.bobber)
    return { x: s.bobber.x, y: s.bobber.y };
  if (s.mode === 'landed') return { x: 430 - 60, y: VIEW.waterY - 86 };
  return null;
}
function drawBobber(ctx, s) {
  const dip = s.wait ? s.wait.bobDip * 15 : 0;
  const bob = s.mode === 'waiting' ? Math.sin(s.t * 3.2) * 2.5 : 0;
  const x = s.bobber.x, y = s.bobber.y + dip + bob;
  ctx.fillStyle = '#d9534f'; ctx.beginPath(); ctx.arc(x, y, 9, Math.PI, 6.29); ctx.fill();
  ctx.fillStyle = '#f7f2e2'; ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = 'rgba(20,30,40,0.5)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(x, y, 9, 0, 6.29); ctx.stroke();
  ctx.fillStyle = '#2c2c34'; ctx.fillRect(x - 1.5, y - 20, 3, 12);
  if (s.wait && s.wait.stage === 'bite') {
    ctx.fillStyle = '#ffdf5e'; ctx.strokeStyle = '#7a2c14'; ctx.lineWidth = 5;
    ctx.font = '900 64px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const yy = y - 62 + Math.sin(s.t * 14) * 4;
    ctx.strokeText('!', x, yy); ctx.fillText('!', x, yy);
  } else if (s.wait && s.wait.stage === 'nibble') {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.font = '700 30px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('…', x, y - 40);
  }
}
