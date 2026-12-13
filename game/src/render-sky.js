// render-sky.js — Lanternmere's mood: phase skies, mountains, pines, lanterns.
import { VIEW } from './config.js';
import { phaseOf, weatherOf } from './state.js';

function ridge(ctx, baseY, amp, seed, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, VIEW.waterY);
  for (let x = 0; x <= VIEW.sceneW; x += 18) {
    const y = baseY - Math.abs(Math.sin(x * 0.008 + seed)) * amp
      - Math.sin(x * 0.021 + seed * 2) * amp * 0.35;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(VIEW.sceneW, VIEW.waterY); ctx.closePath(); ctx.fill();
}
function pine(ctx, x, y, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x - 2, y - h * 0.18, 4, h * 0.18);
  for (let i = 0; i < 3; i++) {
    const w = h * (0.42 - i * 0.1), top = y - h * (0.32 + i * 0.26);
    ctx.beginPath(); ctx.moveTo(x - w / 2, top + h * 0.3);
    ctx.lineTo(x + w / 2, top + h * 0.3); ctx.lineTo(x, top); ctx.closePath(); ctx.fill();
  }
}
function lantern(ctx, x, y, glow, t, i) {
  const flicker = 0.85 + Math.sin(t * 7 + i * 2.4) * 0.15;
  const r = 46 * glow * flicker;
  if (r > 4) {
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, 'rgba(255,196,96,0.55)'); g.addColorStop(1, 'rgba(255,196,96,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.29); ctx.fill();
  }
  ctx.fillStyle = '#3a2c20'; ctx.fillRect(x - 1, y - 16, 2, 8);
  ctx.fillStyle = '#ffca6a';
  ctx.beginPath(); ctx.ellipse(x, y, 7, 9, 0, 0, 6.29); ctx.fill();
  ctx.strokeStyle = 'rgba(90,50,20,0.8)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.ellipse(x, y, 7, 9, 0, 0, 6.29); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 7, y); ctx.lineTo(x + 7, y); ctx.stroke();
}
export function drawSky(ctx, s) {
  const ph = phaseOf(s), W = VIEW.sceneW, H = VIEW.waterY;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, ph.sky[0]); g.addColorStop(0.62, ph.sky[1]); g.addColorStop(1, ph.sky[2]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (ph.id === 'night' || ph.id === 'dusk') {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 70; i++) {
      const x = (i * 137.5) % W, y = (i * 89.3) % 260;
      ctx.globalAlpha = (ph.id === 'night' ? 0.9 : 0.35) * (0.4 + ((i * 7) % 10) / 16);
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
  }
  // Sun or moon with a soft halo.
  const sunX = ph.id === 'dawn' ? 700 : ph.id === 'dusk' ? 640 : 720;
  const halo = ctx.createRadialGradient(sunX, ph.sunY, 8, sunX, ph.sunY, 130);
  halo.addColorStop(0, 'rgba(255,240,200,0.75)'); halo.addColorStop(1, 'rgba(255,240,200,0)');
  ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(sunX, ph.sunY, 130, 0, 6.29); ctx.fill();
  ctx.fillStyle = ph.sun; ctx.beginPath();
  ctx.arc(sunX, ph.sunY, ph.id === 'night' ? 30 : 40, 0, 6.29); ctx.fill();
  if (ph.id === 'night') { ctx.fillStyle = ph.sky[0]; ctx.beginPath();
    ctx.arc(sunX + 20, ph.sunY - 10, 24, 0, 6.29); ctx.fill(); }
  // Drifting clouds.
  ctx.fillStyle = ph.id === 'night' ? 'rgba(40,55,95,0.8)' : 'rgba(255,250,240,0.75)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 230 + s.t * (6 + i * 2)) % (W + 240)) - 120;
    const cy = 56 + i * 34;
    for (const [dx, dy, r] of [[0, 0, 34], [36, 6, 26], [-38, 8, 24], [8, -14, 24]]) {
      ctx.beginPath(); ctx.ellipse(cx + dx, cy + dy, r * 1.5, r * 0.55, 0, 0, 6.29); ctx.fill();
    }
  }
  // Birds at dawn and dusk.
  if (ph.id === 'dawn' || ph.id === 'dusk') {
    ctx.strokeStyle = 'rgba(30,30,50,0.75)'; ctx.lineWidth = 2.2;
    for (let i = 0; i < 6; i++) {
      const bx = ((i * 150 + s.t * 22) % (W + 80)) - 40, by = 90 + i * 22 + Math.sin(s.t * 3 + i) * 5;
      const flap = Math.sin(s.t * 9 + i * 1.7) * 5;
      ctx.beginPath();
      ctx.moveTo(bx - 11, by + flap); ctx.quadraticCurveTo(bx - 4, by - 4, bx, by);
      ctx.quadraticCurveTo(bx + 4, by - 4, bx + 11, by + flap); ctx.stroke();
    }
  }
  const dark = ph.id === 'night' ? 0.45 : ph.id === 'dusk' ? 0.75 : 1;
  ridge(ctx, 330, 120, 1.7, `rgba(${Math.round(88*dark)},${Math.round(110*dark)},${Math.round(140*dark)},0.85)`);
  ridge(ctx, 392, 74, 4.2, `rgba(${Math.round(52*dark)},${Math.round(84*dark)},${Math.round(84*dark)},0.95)`);
  for (let i = 0; i < 26; i++) {
    const x = 18 + i * 35 + ((i * 53) % 17);
    pine(ctx, x, H + 4, 44 + ((i * 37) % 40), `rgba(${Math.round(30*dark)},${Math.round(66*dark)},${Math.round(52*dark)},1)`);
  }
  // The lantern string over the dock — the lake's namesake.
  ctx.strokeStyle = 'rgba(40,30,24,0.85)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(6, 210);
  ctx.quadraticCurveTo(190, 268, 386, 222); ctx.stroke();
  for (let i = 0; i < 6; i++) {
    const t = i / 5, x = 20 + t * 350;
    const y = 214 + Math.sin(t * Math.PI) * 34 + t * 8;
    lantern(ctx, x, y + 18, ph.glow, s.t, i);
  }
  if (weatherOf(s).id === 'rain') drawRain(ctx, s);
}
function drawRain(ctx, s) {
  ctx.strokeStyle = 'rgba(190,220,240,0.5)'; ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let i = 0; i < 90; i++) {
    const x = ((i * 97 + s.t * 260) % (VIEW.sceneW + 60)) - 30;
    const y = (i * 61 + s.t * 620) % VIEW.h;
    ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 17);
  }
  ctx.stroke();
}
export function phaseGlow(s) { return phaseOf(s).glow; }
