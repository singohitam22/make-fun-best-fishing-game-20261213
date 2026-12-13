// render-fish.js — procedural fish that look like their species, plus shadows.
export function fishLength(kg, species) {
  return 34 + Math.cbrt(kg) * 52 * (species.long ? 1.35 : 1);
}
// Draw a fish centred at (x,y), facing left when dir<0. len in pixels.
export function drawFish(ctx, species, x, y, len, dir = -1, wiggle = 0, alpha = 1) {
  const h = len * (species.long ? 0.2 : 0.34);
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1); ctx.globalAlpha = alpha;
  const sway = Math.sin(wiggle) * len * 0.05;
  // Tail.
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(len * 0.36, 0);
  ctx.quadraticCurveTo(len * 0.58, -h * 0.95 + sway, len * 0.62, -h * 0.85 + sway);
  ctx.quadraticCurveTo(len * 0.5, sway * 0.4, len * 0.62, h * 0.85 + sway);
  ctx.quadraticCurveTo(len * 0.58, h * 0.95 + sway, len * 0.36, 0);
  ctx.fill();
  // Body.
  const g = ctx.createLinearGradient(0, -h, 0, h);
  g.addColorStop(0, species.body); g.addColorStop(0.72, species.body); g.addColorStop(1, species.belly);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-len / 2, 0);
  ctx.quadraticCurveTo(-len * 0.22, -h, len * 0.18, -h * 0.72);
  ctx.quadraticCurveTo(len * 0.44, -h * 0.3, len * 0.42, 0);
  ctx.quadraticCurveTo(len * 0.44, h * 0.3, len * 0.18, h * 0.72);
  ctx.quadraticCurveTo(-len * 0.22, h, -len / 2, 0);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,30,40,0.35)'; ctx.lineWidth = 1.6; ctx.stroke();
  drawPattern(ctx, species, len, h);
  // Dorsal + pectoral fins.
  ctx.fillStyle = species.fin;
  ctx.beginPath(); ctx.moveTo(-len * 0.05, -h * 0.78);
  ctx.quadraticCurveTo(len * 0.14, -h * 1.35, len * 0.3, -h * 0.62);
  ctx.quadraticCurveTo(len * 0.1, -h * 0.55, -len * 0.05, -h * 0.78); ctx.fill();
  ctx.save(); ctx.translate(-len * 0.16, h * 0.32); ctx.rotate(0.7 + Math.sin(wiggle * 1.4) * 0.25);
  ctx.beginPath(); ctx.ellipse(0, h * 0.3, len * 0.07, h * 0.42, 0, 0, 6.29); ctx.fill(); ctx.restore();
  // Gill curve, eye, mouth (skipped for the underwater shadow).
  if (species.shadow) { ctx.restore(); return; }
  ctx.strokeStyle = 'rgba(20,30,40,0.4)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(-len * 0.24, 0, h * 0.62, -1.1, 1.1); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-len * 0.36, -h * 0.22, Math.max(3, len * 0.045), 0, 6.29); ctx.fill();
  ctx.fillStyle = '#16202c'; ctx.beginPath(); ctx.arc(-len * 0.375, -h * 0.22, Math.max(1.8, len * 0.026), 0, 6.29); ctx.fill();
  ctx.strokeStyle = 'rgba(20,30,40,0.55)';
  ctx.beginPath(); ctx.arc(-len * 0.47, h * 0.08, len * 0.045, 0.4, 2.4); ctx.stroke();
  if (species.whiskers) {
    ctx.strokeStyle = species.belly; ctx.lineWidth = 2;
    for (const dy of [-0.12, 0.22]) {
      ctx.beginPath(); ctx.moveTo(-len * 0.48, h * dy);
      ctx.quadraticCurveTo(-len * 0.66, h * (dy + 0.3), -len * 0.72, h * (dy + 0.75)); ctx.stroke();
    }
  }
  ctx.restore();
}
function drawPattern(ctx, species, len, h) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-len / 2, 0);
  ctx.quadraticCurveTo(-len * 0.22, -h, len * 0.18, -h * 0.72);
  ctx.quadraticCurveTo(len * 0.44, -h * 0.3, len * 0.42, 0);
  ctx.quadraticCurveTo(len * 0.44, h * 0.3, len * 0.18, h * 0.72);
  ctx.quadraticCurveTo(-len * 0.22, h, -len / 2, 0);
  ctx.clip();
  if (species.pattern === 'stripe') {
    ctx.fillStyle = species.fin; ctx.globalAlpha = 0.75;
    ctx.fillRect(-len / 2, -h * 0.16, len, h * 0.32);
  } else if (species.pattern === 'bars') {
    ctx.fillStyle = 'rgba(30,50,30,0.55)';
    for (let i = 0; i < 5; i++) ctx.fillRect(-len * 0.3 + i * len * 0.16, -h, len * 0.07, h * 2);
  } else if (species.pattern === 'spots') {
    ctx.fillStyle = 'rgba(25,25,35,0.5)';
    for (let i = 0; i < 16; i++) {
      const x = -len * 0.4 + ((i * 37) % 80) / 100 * len;
      const y = -h * 0.7 + ((i * 53) % 100) / 100 * h * 1.3;
      ctx.beginPath(); ctx.arc(x, y, len * 0.028, 0, 6.29); ctx.fill();
    }
  } else if (species.pattern === 'patches') {
    ctx.fillStyle = species.fin; ctx.globalAlpha = 0.9;
    for (const [px, py, r] of [[-0.28, -0.3, 0.16], [0.02, 0.25, 0.2], [0.26, -0.35, 0.13]]) {
      ctx.beginPath(); ctx.ellipse(px * len, py * h * 2, r * len, r * h * 1.6, 0.4, 0, 6.29); ctx.fill();
    }
  } else if (species.pattern === 'plates') {
    ctx.strokeStyle = 'rgba(30,40,50,0.6)'; ctx.lineWidth = 2.4;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.arc(-len * 0.34 + i * len * 0.15, 0, h * 0.8, -1.2, 1.2); ctx.stroke();
    }
  } else if (species.pattern === 'glow') {
    ctx.fillStyle = '#ffd98a';
    for (let i = 0; i < 7; i++) {
      const x = -len * 0.38 + i * len * 0.13;
      const g = ctx.createRadialGradient(x, 0, 1, x, 0, len * 0.07);
      g.addColorStop(0, 'rgba(255,217,138,0.95)'); g.addColorStop(1, 'rgba(255,217,138,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, 0, len * 0.07, 0, 6.29); ctx.fill();
    }
  }
  ctx.restore();
}
// The approaching shadow: shape only, darker than the water, tail sweeping.
export function drawShadow(ctx, species, x, y, t) {
  const len = 78 + species.strength * 22;
  ctx.save(); ctx.globalAlpha = 0.34;
  drawFish(ctx, { ...species, body: '#10222e', belly: '#10222e', fin: '#10222e', pattern: 'plain', whiskers: false, shadow: true },
    x, y, len, 1, t * 6);
  ctx.restore();
}
export function rarityLabel(species) { return species.rarity.toUpperCase(); }
