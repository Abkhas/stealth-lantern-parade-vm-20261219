// Crowd flow: marchers are simulated agents in lanes, not a texture.
// Each lane has a direction and speed; drum cues can reverse one lane.
export function seededRandom(seed) { let a = seed >>> 0; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; }
const COSTUMES = ['#e4572e','#f2b134','#2ec4b6','#e56399','#7c5cbf','#4ea5d9','#f4e1c1','#d1495b','#30638e','#8ac926','#ff8fa3','#ffd166'];
const SKIN = ['#f2c29b','#c98a5e','#8d5a3b','#f7d7b5','#a66a42'];
export function makeCrowd(seed, count, lanes) {
  const rnd = seededRandom(seed), crowd = [];
  const knots = lanes.flatMap(l => [180, 470, 760].map(x => ({ x: x + rnd() * 90, y: l.y })));
  for (let i = 0; i < count; i++) {
    const lane = lanes[i % lanes.length];
    const knot = knots[(i % lanes.length) * 3 + ((i / lanes.length | 0) % 3)];
    const clustered = i % 5 !== 4; // dense knots with open cobbles between
    crowd.push({ x: clustered ? knot.x + (rnd() - 0.5) * 130 : 30 + rnd() * 960,
      y: lane.y + (rnd() - 0.5) * (clustered ? 86 : 74), lane: i % lanes.length,
      costume: COSTUMES[(rnd() * COSTUMES.length) | 0], skin: SKIN[(rnd() * SKIN.length) | 0],
      phase: rnd() * 6.28, lantern: rnd() < 0.28, child: rnd() < 0.07, speed: 0.85 + rnd() * 0.35 });
  }
  return crowd;
}
export function stepCrowd(crowd, lanes, dt, t) {
  for (const m of crowd) {
    const lane = lanes[m.lane];
    m.x += lane.dir * lane.speed * m.speed * dt;
    m.y += Math.sin(t * 2.2 + m.phase) * 4 * dt;
    if (m.x > 1060) m.x = -30; if (m.x < -40) m.x = 1050;
  }
}
export function densityAt(crowd, x, y, radius = 78) {
  let n = 0; for (const m of crowd) { const dx = m.x - x, dy = m.y - y; if (dx * dx + dy * dy < radius * radius) n++; }
  return n;
}
