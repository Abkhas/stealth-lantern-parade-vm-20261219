// Parade renderer: a living festival street from above. The crowd is
// the cover, so the scene is the system — teal density knots, red
// cones on open cobbles, floats, lantern strings, named wardens.
import { drawCone } from './vision-cones.js';
import { BLEND_RING } from './blend-model.js';
import { seededRandom } from './crowd-flow.js';

export function drawStreet(ctx, palette) {
  ctx.fillStyle = palette.floor; ctx.fillRect(0, 40, 1024, 552);
  const rnd = seededRandom(77);
  ctx.strokeStyle = palette.cobble; ctx.lineWidth = 2;
  for (let y = 70; y < 592; y += 44) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1024, y - 18); ctx.stroke(); }
  for (let i = 0; i < 90; i++) { ctx.beginPath(); ctx.arc(rnd() * 1024, 50 + rnd() * 530, 14 + rnd() * 22, 0, 6.29); ctx.stroke(); }
  // building fronts top and bottom
  for (const [y, h] of [[40, 34], [556, 36]]) {
    for (let x = 0; x < 1024; x += 86) {
      ctx.fillStyle = ['#2a1e5c','#3b2566','#241a4d','#43265e'][(x / 86 | 0) % 4];
      ctx.fillRect(x, y, 82, h);
      ctx.fillStyle = '#ffd166';
      for (let wx = x + 10; wx < x + 74; wx += 20) ctx.fillRect(wx, y + 9, 11, 14);
    }
  }
}
export function lanternStrings(ctx, t) {
  for (let row = 0; row < 3; row++) {
    const y0 = 96 + row * 190;
    ctx.strokeStyle = 'rgba(255,209,102,0.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, y0);
    ctx.quadraticCurveTo(512, y0 + 46, 1024, y0 - 8); ctx.stroke();
    for (let i = 0; i < 17; i++) {
      const x = 30 + i * 60, y = y0 + Math.sin(i / 16 * Math.PI) * 34 + Math.sin(t * 2 + i) * 2;
      const g = ctx.createRadialGradient(x, y, 2, x, y, 26);
      g.addColorStop(0, 'rgba(255,190,80,0.85)'); g.addColorStop(1, 'rgba(255,150,40,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 26, 0, 6.29); ctx.fill();
      ctx.fillStyle = ['#ff5d3a','#ffd166','#ff8fa3','#2ee6c8'][i % 4];
      ctx.beginPath(); ctx.ellipse(x, y, 8, 11, 0, 0, 6.29); ctx.fill();
    }
  }
}
export function densityGlow(ctx, crowd) {
  for (const m of crowd) {
    const g = ctx.createRadialGradient(m.x, m.y, 4, m.x, m.y, 52);
    g.addColorStop(0, 'rgba(20,220,190,0.20)'); g.addColorStop(1, 'rgba(20,220,190,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(m.x, m.y, 52, 0, 6.29); ctx.fill();
  }
}
export function drawFloat(ctx, f, t) {
  ctx.save();
  ctx.fillStyle = 'rgba(20,220,190,0.16)'; ctx.fillRect(f.x - 8, f.y + f.h - 6, f.w + 16, 22); // teal safe side
  ctx.fillStyle = f.hue; ctx.beginPath(); ctx.roundRect(f.x, f.y, f.w, f.h, 16); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.roundRect(f.x + 10, f.y + 10, f.w - 20, 26, 10); ctx.fill();
  for (let i = 0; i < 7; i++) {
    const x = f.x + 18 + i * (f.w - 30) / 6, y = f.y + 16 + Math.sin(t * 3 + i) * 2;
    ctx.fillStyle = ['#ffd166','#ff5d3a','#2ee6c8','#ff8fa3'][i % 4];
    ctx.beginPath(); ctx.ellipse(x, y, 7, 10, 0, 0, 6.29); ctx.fill();
  }
  ctx.fillStyle = '#fff7e0'; ctx.font = 'bold 14px system-ui, sans-serif'; ctx.textBaseline = 'middle';
  ctx.fillText(f.kind, f.x + 14, f.y + f.h - 18);
  if (f.mask) {
    const mx = f.x + f.w / 2, my = f.y + 48;
    const g = ctx.createRadialGradient(mx, my, 2, mx, my, 44);
    g.addColorStop(0, 'rgba(255,230,150,0.95)'); g.addColorStop(1, 'rgba(255,200,60,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(mx, my, 44, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.ellipse(mx, my, 24, 15, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#20164a';
    ctx.beginPath(); ctx.ellipse(mx - 9, my - 2, 5, 3.4, 0, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.ellipse(mx + 9, my - 2, 5, 3.4, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#e0115f'; ctx.beginPath(); ctx.arc(mx, my - 11, 5, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#20164a'; ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText('jewelled mask', mx + 30, my);
  }
  ctx.restore();
}
export function drawFigure(ctx, x, y, costume, skin, dir, scale = 1, lantern = false) {
  const s = scale, bob = Math.sin(x * 0.08 + y) * 2;
  ctx.save(); ctx.translate(x, y + bob); ctx.scale(dir >= 0 ? s : -s, s);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(0, 24, 15, 6, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = costume; ctx.beginPath(); ctx.roundRect(-13, -4, 26, 30, 10); ctx.fill(); // coat
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(-13, 12, 26, 5); // sash band
  ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(0, -14, 10, 0, 6.29); ctx.fill(); // face
  ctx.fillStyle = '#241a3d'; ctx.beginPath(); ctx.arc(0, -19, 10, Math.PI, 6.29); ctx.fill(); // hair/hat
  ctx.fillStyle = costume; ctx.fillRect(-11, -22, 22, 5); // hat brim
  if (lantern) {
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(12, 2); ctx.lineTo(24, -6); ctx.stroke();
    ctx.fillStyle = '#ffb02e'; ctx.beginPath(); ctx.ellipse(27, 2, 7, 10, 0, 0, 6.29); ctx.fill();
  }
  ctx.restore();
}
export function drawWarden(ctx, w) {
  drawCone(ctx, w);
  ctx.save(); ctx.translate(w.x, w.y);
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.ellipse(0, 30, 18, 7, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#141126'; ctx.beginPath(); ctx.roundRect(-16, -6, 32, 38, 10); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#f7e3c3'; ctx.beginPath(); ctx.arc(0, -18, 12, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#141126'; ctx.fillRect(-14, -32, 28, 9); ctx.fillRect(-9, -42, 18, 12);
  ctx.fillStyle = '#ffb02e'; ctx.beginPath(); ctx.ellipse(24, 8, 8, 12, 0, 0, 6.29); ctx.fill();
  // suspicion arc over head
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(0, -52, 13, Math.PI, 2 * Math.PI); ctx.stroke();
  ctx.strokeStyle = w.suspicion > 0.55 ? '#ff3b30' : '#ffb02e';
  ctx.beginPath(); ctx.arc(0, -52, 13, Math.PI, Math.PI + Math.PI * Math.max(0.06, w.suspicion)); ctx.stroke();
  ctx.restore();
}
export function drawYou(ctx, you, blend, t) {
  const ring = BLEND_RING[blend.level];
  ctx.save();
  ctx.strokeStyle = ring; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(you.x, you.y + 22, 30 + Math.sin(t * 4) * 2, 13, 0, 0, 6.29); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(you.x, you.y + 22, 36, 16, 0, 0, 6.29); ctx.stroke();
  drawFigure(ctx, you.x, you.y, '#fff3d6', '#f2c29b', you.vx >= 0 ? 1 : -1, 1.25);
  ctx.fillStyle = '#d90429'; // red sash
  ctx.save(); ctx.translate(you.x, you.y); ctx.rotate(0.6); ctx.fillRect(-16, -2, 32, 8); ctx.restore();
  ctx.restore();
}
export function drawExit(ctx, x, y) {
  ctx.fillStyle = '#0b3d2e'; ctx.beginPath(); ctx.roundRect(x, y, 96, 104, 12); ctx.fill();
  ctx.strokeStyle = '#2ee6a8'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#123f31'; ctx.fillRect(x + 14, y + 34, 68, 70);
  ctx.fillStyle = '#2ee6a8'; ctx.font = 'bold 22px system-ui, sans-serif'; ctx.textBaseline = 'middle';
  ctx.fillText('EXIT', x + 22, y + 20);
  ctx.font = 'bold 13px system-ui, sans-serif'; ctx.fillText('side gate', x + 18, y + 92);
}
export function confettiRain(ctx, t, seed = 9) {
  const rnd = seededRandom(seed);
  for (let i = 0; i < 130; i++) {
    const x = rnd() * 1024, y = 50 + ((rnd() * 540 + t * 40) % 540);
    ctx.fillStyle = ['#ff5d3a','#ffd166','#2ee6c8','#ff8fa3','#7c5cbf'][i % 5];
    ctx.save(); ctx.translate(x, y); ctx.rotate(rnd() * 6.28); ctx.fillRect(-4, -2, 8, 4); ctx.restore();
  }
}
