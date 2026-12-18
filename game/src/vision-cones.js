// Vision cones: saturated red-orange fans over open cobbles, blocked
// by floats and stalls. Range and half-angle are cover-scale honest.
export const CONE_RANGE = 215, CONE_HALF = 0.48;
export function coneSees(w, x, y, blockers) {
  const dx = x - w.x, dy = y - w.y, dist = Math.hypot(dx, dy);
  if (dist > CONE_RANGE) return false;
  let d = Math.atan2(dy, dx) - w.angle;
  while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
  if (Math.abs(d) > CONE_HALF) return false;
  for (const b of blockers) { // segment vs rect, sampled
    for (let s = 0.15; s < 0.95; s += 0.1) {
      const px = w.x + dx * s, py = w.y + dy * s;
      if (px > b.x && px < b.x + b.w && py > b.y && py < b.y + b.h) return false;
    }
  }
  return true;
}
export function drawCone(ctx, w) {
  ctx.save();
  ctx.beginPath(); ctx.moveTo(w.x, w.y);
  ctx.arc(w.x, w.y, CONE_RANGE, w.angle - CONE_HALF, w.angle + CONE_HALF);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255,72,32,0.34)'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,120,60,0.9)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
}
