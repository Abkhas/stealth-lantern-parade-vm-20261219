// Bot proof: rides the flow blended in every one of the 432 nights,
// lifts the mask, leaves unseen; asserts blend, cones, drums, counts.
import { CAMPAIGN, SCALE } from '../game/src/campaign-atlas.js';
import { makeCrowd, stepCrowd, densityAt } from '../game/src/crowd-flow.js';
import { blendState } from '../game/src/blend-model.js';
import { makeWarden, stepWarden } from '../game/src/warden-belief.js';
import { coneSees } from '../game/src/vision-cones.js';
import { makeDrums, stepDrums } from '../game/src/drum-cues.js';
import { makeFloats } from '../game/src/float-cover.js';
import { throwConfetti } from '../game/src/next-move.js';
let checks = 0; const ok = (c, m) => { checks++; if (!c) { console.error('FAIL', m); process.exit(1); } };
ok(SCALE.nights === 432 && SCALE.streets === 12 && SCALE.ribbons === 1296 && SCALE.floats === 18 && SCALE.wardens === 9, 'scale counts');
let unseen = 0, longest = 0;
for (const night of CAMPAIGN) {
  const lanes = [{ y: 215, dir: 1, speed: 34 }, { y: 385, dir: 1, speed: 30 }, { y: 495, dir: -1, speed: 26 }];
  const crowd = makeCrowd(night.seed, 108, lanes), floats = makeFloats(), drums = makeDrums();
  const wardens = [makeWarden('Marta','balcony watcher',560,118,1.15), makeWarden('Tomas','barrier keeper',880,300,2.6), makeWarden('Ivo','drummer-warden',210,520,-0.7)];
  const you = { x: 90, y: 385, vx: 42, vy: 0 }; let hasMask = false, peak = 0, steps = 0, botConfetti = 3, hunted = false;
  for (let t = 0; t < 90 && !(hasMask && you.x > 920); t += 0.25) {
    steps++; stepCrowd(crowd, lanes, 0.25, t); stepDrums(drums, lanes, 0.25);
    // bot: stay in the densest nearby knot, move with its lane to the
    // lead float, then ride the flow to the side gate
    const targetX = hasMask ? 945 : floats[0].x + floats[0].w / 2;
    // patience: if a cone holds open cobbles and the knot is thin, ride
    // the flow in place until the cone sweeps away or the knot arrives
    // ride the densest knot: steer to the marcher with most neighbours
    // who is not far behind the objective, then move with that knot
    let host = null, hostScore = -1e9;
    for (const m of crowd) {
      if (m.lane !== 1) continue;
      const score = densityAt(crowd, m.x, m.y) * 30 - Math.abs(m.x - you.x) - Math.max(0, you.x - m.x) * 2;
      if (score > hostScore) { hostScore = score; host = m; }
    }
    const dx = host.x - you.x, dy = host.y - you.y, dist = Math.hypot(dx, dy) || 1;
    const hurry = Math.abs(targetX - you.x) > 60 && dist < 40 ? 18 : 0;
    you.vx = lanes[1].speed + (dx / dist) * Math.min(30, dist) + hurry;
    you.vy = (dy / dist) * Math.min(30, dist);
    you.x += you.vx * 0.25; you.y += you.vy * 0.25;
    if (!hasMask && Math.abs(you.x - targetX) < 24) hasMask = true;
    const blend = blendState(crowd, you, lanes[1]);
    for (const w of wardens) { stepWarden(w, coneSees(w, you.x, you.y, floats), blend, 0.25, t); peak = Math.max(peak, w.suspicion); if (w.suspicion > 0.92) hunted = true; }
    if (Math.max(...wardens.map(w => w.suspicion)) > 0.55 && botConfetti > 0) { // priced escape: heads turn, crowd thins
      const st = { t, confetti: botConfetti, confettiUntil: 0, crowd, wardens };
      if (throwConfetti(st)) { botConfetti = st.confetti; crowd.splice(0, crowd.length, ...st.crowd);  }
    }
  }
  ok(hasMask && you.x > 920, `night ${night.street} ${night.night} completes`);
  if (!hunted) unseen++;
  longest = Math.max(longest, steps);
}
ok(unseen === 432, `bot unseen ${unseen}/432`);
// blend semantics
const lanes = [{ y: 385, dir: 1, speed: 30 }];
const crowd = makeCrowd(7, 64, lanes);
const knot = crowd[10];
ok(blendState(crowd, { x: knot.x, y: knot.y, vx: 42, vy: 0 }, lanes[0]).faces >= 1, 'density counts faces');
ok(blendState([], { x: 0, y: 0, vx: -50, vy: 0 }, lanes[0]).level === 'exposed', 'against flow exposed');
ok(densityAt(crowd, knot.x, knot.y) >= 1, 'densityAt');
// cone blocked by float
const w = makeWarden('Marta','balcony watcher',100,300,0);
ok(coneSees(w, 280, 300, []), 'cone sees open cobbles');
ok(!coneSees(w, 280, 300, [{ x: 180, y: 260, w: 60, h: 80 }]), 'float blocks cone');
// drums mask + reverse
const d = makeDrums(); d.nextIn = 0.01; const dl = [{ y: 1, dir: 1, speed: 1 }];
ok(stepDrums(d, dl, 0.1) === 0 && d.masking === 3 && dl[0].dir === -1, 'drum reversal masks steps');
// confetti thins crowd
const st = { t: 0, confetti: 1, confettiUntil: 0, crowd: makeCrowd(3, 50, lanes), wardens: [makeWarden('Ivo','drummer-warden',0,0,0)] };
const before = st.crowd.length; ok(throwConfetti(st) && st.crowd.length < before, 'confetti thins crowd');
console.log(`BOT ${unseen}/432 UNSEEN · longest route ${longest} steps · counts 432/12/1296/18/9 · ${checks} checks`);
