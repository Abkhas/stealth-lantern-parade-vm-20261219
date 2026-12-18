// THE LANTERN PARADE — hide in the crowd; wardens spot the one face
// moving against the parade. Steal the jewelled mask from the lead
// float, leave by the side gate unseen. WASD, Shift, C, Space.
import { makeCrowd, stepCrowd, seededRandom } from './crowd-flow.js';
import { blendState } from './blend-model.js';
import { makeWarden, stepWarden, wardenPill } from './warden-belief.js';
import { coneSees } from './vision-cones.js';
import { makeDrums, stepDrums } from './drum-cues.js';
import { makeFloats, stepFloats } from './float-cover.js';
import { nearMissLine, recoveryHint } from './alarm-recovery.js';
import { moveChips, throwConfetti } from './next-move.js';
import { STREETS, SCALE } from './campaign-atlas.js';
import * as R from './parade-renderer.js';
import * as H from './hud-ribbons.js';

const cv = document.getElementById('game'), ctx = cv.getContext('2d');
const shot = new URLSearchParams(location.search).get('shot');
const keys = {};
addEventListener('keydown', e => { keys[e.key.toLowerCase()] = true; if (e.key === ' ') e.preventDefault(); });
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });

function freshState(scene) {
  const lanes = [{ y: 215, dir: 1, speed: 34 }, { y: 385, dir: 1, speed: 30 }, { y: 495, dir: -1, speed: 26 }];
  const s = { t: 0, scene, lanes, crowd: makeCrowd(1234 + scene * 99, 108, lanes),
    floats: makeFloats(), drums: makeDrums(), confetti: 3, confettiUntil: 0,
    you: { x: 640, y: 385, vx: 40, vy: 0 }, hasMask: false, banner: '', bannerUntil: 0,
    wardens: [makeWarden('Marta', 'balcony watcher', 560, 118, 1.15),
              makeWarden('Tomas', 'barrier keeper', 880, 300, 2.6),
              makeWarden('Ivo', 'drummer-warden', 210, 520, -0.7)] };
  if (scene === 1) { // cover: Marta WARY cooling, Tomas on open cobbles
    s.wardens[0].state = 'SEARCH'; s.wardens[0].suspicion = 0.62; s.wardens[0].cool = 6; s.wardens[0].angle = 1.9;
    s.wardens[1].suspicion = 0.18; s.wardens[2].suspicion = 0.1;
    s.you = { x: 645, y: 392, vx: 42, vy: 0 };
    const knot = makeCrowd(2026, 20, [s.lanes[1]]);
    knot.forEach((m, i) => { m.x = 585 + (i % 5) * 30 + (i * 7) % 13; m.y = 352 + ((i / 5) | 0) * 27; m.lane = 1; });
    s.crowd.push(...knot);
  }
  if (scene === 2) { // dawn reversal
    s.lanes[0].dir = -1; s.banner = 'DRUMS — the east lane turns!'; s.bannerUntil = 99;
    s.drums.masking = 2.4; s.you = { x: 520, y: 222, vx: -42, vy: 0 };
    s.wardens[0].state = 'CURIOUS'; s.wardens[0].suspicion = 0.4; s.wardens[0].x = 700; s.wardens[0].y = 130; s.wardens[0].angle = 2.2;
    s.wardens[1].x = 180; s.wardens[1].y = 300; s.wardens[1].angle = 0.4;
  }
  if (scene === 4) { // exposed, confetti, recovery
    s.you = { x: 470, y: 320, vx: -50, vy: 0 }; s.confettiUntil = 99; s.drums.masking = 2.1;
    s.wardens[0].x = 330; s.wardens[0].y = 180; s.wardens[0].angle = 0.75; s.wardens[0].suspicion = 0.78; s.wardens[0].state = 'WARY'; s.wardens[0].cool = 6;
    s.wardens[1].x = 820; s.wardens[1].y = 180; s.wardens[1].angle = 2.4; s.wardens[1].suspicion = 0.3;
    // thin the crowd around you, dense knot ahead
    s.crowd = s.crowd.filter(m => Math.hypot(m.x - 470, m.y - 320) > 130);
    const extra = makeCrowd(555, 26, [s.lanes[1]]);
    extra.forEach(m => { m.x = 660 + (m.x % 220); m.y = 350 + (m.y % 90); });
    s.crowd.push(...extra);
  }
  return s;
}
let state = freshState(shot ? Number(shot) : 1);
let confettiPressed = false;

function step(dt) {
  state.t += dt;
  stepCrowd(state.crowd, state.lanes, dt, state.t);
  stepFloats(state.floats, dt);
  const reversed = stepDrums(state.drums, state.lanes, dt);
  if (reversed >= 0) { state.banner = 'DRUMS — a lane turns! Move with it or be seen'; state.bannerUntil = state.t + 3; }
  if (!shot) {
    const sp = keys['shift'] ? 190 : 118;
    state.you.vx = ((keys['d'] ? 1 : 0) - (keys['a'] ? 1 : 0)) * sp;
    state.you.vy = ((keys['s'] ? 1 : 0) - (keys['w'] ? 1 : 0)) * sp;
    if (keys[' ']) { state.you.x += state.you.vx * dt * 2.2; } // slip between marchers
    state.you.x = Math.max(24, Math.min(1000, state.you.x + state.you.vx * dt));
    state.you.y = Math.max(90, Math.min(570, state.you.y + state.you.vy * dt));
    if (keys['c'] && !confettiPressed) throwConfetti(state);
    confettiPressed = !!keys['c'];
    const lead = state.floats[0];
    if (!state.hasMask && Math.hypot(state.you.x - (lead.x + lead.w / 2), state.you.y - (lead.y + 48)) < 70) state.hasMask = true;
    if (state.hasMask && state.you.x > 920 && state.you.y > 440) { state.banner = 'OUT UNSEEN — the parade never knew your face'; state.bannerUntil = state.t + 4; }
  }
  const lane = state.lanes.reduce((a, b) => Math.abs(b.y - state.you.y) < Math.abs(a.y - state.you.y) ? b : a);
  state.blend = blendState(state.crowd, state.you, lane);
  for (const w of state.wardens) {
    const sees = coneSees(w, state.you.x, state.you.y, state.floats) && state.t > state.confettiUntil;
    if (!shot) stepWarden(w, sees, state.blend, dt, state.t);
  }
}

function drawAtlas() {
  ctx.fillStyle = '#14103a'; ctx.fillRect(0, 0, 1024, 640);
  const rnd = seededRandom(4242);
  // river + roofs: a place, not a panel grid
  ctx.strokeStyle = '#1d4e6b'; ctx.lineWidth = 54; ctx.beginPath();
  ctx.moveTo(-20, 520); ctx.bezierCurveTo(300, 430, 650, 560, 1050, 430); ctx.stroke();
  for (let i = 0; i < 130; i++) {
    ctx.fillStyle = ['#241a4d','#2e2060','#1c1445','#35256e'][(rnd() * 4) | 0];
    ctx.fillRect(rnd() * 1000, 50 + rnd() * 500, 34 + rnd() * 40, 24 + rnd() * 30);
  }
  STREETS.forEach((name, i) => {
    const y = 108 + i * 38, x0 = 60 + (i % 3) * 70;
    ctx.strokeStyle = 'rgba(46,230,200,0.75)'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(x0, y); ctx.bezierCurveTo(380, y - 26, 640, y + 22, 900 - (i % 4) * 40, y - 8); ctx.stroke();
    for (let d = 0; d < 15; d++) { // crowd dots + floats along the route
      const x = x0 + d * 54 + rnd() * 18, yy = y + Math.sin(d + i) * 10;
      ctx.fillStyle = ['#ffd166','#ff5d3a','#ff8fa3','#2ee6c8'][d % 4];
      ctx.beginPath(); ctx.arc(x, yy, d % 5 === 0 ? 7 : 4, 0, 6.29); ctx.fill();
    }
    ctx.fillStyle = '#fff7e0'; ctx.font = 'bold 15px system-ui, sans-serif'; ctx.textBaseline = 'middle';
    ctx.fillText(name, 24, y - 16);
    ctx.fillStyle = '#ffd166'; ctx.font = 'bold 19px system-ui, sans-serif';
    ctx.fillText('SABC'[i % 4], 948, y);
  });
  ctx.fillStyle = 'rgba(10,10,28,0.9)'; ctx.beginPath(); ctx.roundRect(300, 238, 430, 128, 18); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 76px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(String(SCALE.nights), 430, 310);
  ctx.fillStyle = '#fff7e0'; ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('nights · 12 streets', 600, 288);
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText(`${SCALE.ribbons.toLocaleString('en-US')} ribbons · BOT ${SCALE.nights}/${SCALE.nights} UNSEEN`, 515, 338);
  ctx.textAlign = 'left';
  H.topBar(ctx, state, null); H.footer(ctx);
  H.headline(ctx, 'Every street a parade — blend in, lift the mask, out unseen.');
}

function draw() {
  if (state.scene === 3) { drawAtlas(); return; }
  const palette = state.scene === 2
    ? { floor: '#3d2b5c', cobble: 'rgba(255,180,200,0.16)' }
    : { floor: '#1b1748', cobble: 'rgba(140,150,255,0.15)' };
  R.drawStreet(ctx, palette);
  R.densityGlow(ctx, state.crowd);
  // lane flow arrows
  ctx.font = 'bold 30px system-ui, sans-serif';
  for (const lane of state.lanes) {
    ctx.fillStyle = 'rgba(46,230,200,0.55)';
    for (let x = 90; x < 1000; x += 190) ctx.fillText(lane.dir > 0 ? '››' : '‹‹', x, lane.y - 52);
  }
  for (const f of state.floats) R.drawFloat(ctx, f, state.t);
  R.drawExit(ctx, 906, 448);
  const lane = state.lanes[1];
  for (const m of state.crowd) {
    R.drawFigure(ctx, m.x, m.y, m.costume, m.skin, state.lanes[m.lane].dir, 1, m.lantern);
    if (m.child) R.drawFigure(ctx, m.x, m.y - 38, '#ffd166', m.skin, 1, 0.62);
  }
  for (const w of state.wardens) R.drawWarden(ctx, w);
  R.drawYou(ctx, state.you, state.blend, state.t);
  R.lanternStrings(ctx, state.t);
  if (state.t < state.confettiUntil || state.scene === 4) R.confettiRain(ctx, state.t);
  const wary = state.wardens.find(w => w.state === 'WARY' || w.state === 'SEARCH');
  H.topBar(ctx, state, state.scene === 4 ? wary : null);
  H.headline(ctx, state.scene === 2 ? 'The drums turn a lane — move with the parade or be the one face seen.'
    : 'Hide in the crowd — wardens spot the one face moving against the parade.');
  if (state.banner && state.t < state.bannerUntil) H.pill(ctx, 330, 92, state.banner, 'rgba(90,40,0,0.94)');
  // at most three pills, at their actors
  if (state.scene === 1) {
    H.pill(ctx, 430, 150, wardenPill(state.wardens[0]));
    H.pill(ctx, 548, 258, wardenPill(state.wardens[1]));
    H.pill(ctx, 560, 448, state.blend.pill, 'rgba(4,60,52,0.92)');
    H.nearMiss(ctx, nearMissLine('you pushed against the flow', state.wardens[0]));
    H.chips(ctx, moveChips(state));
  } else if (state.scene === 2) {
    H.pill(ctx, 560, 160, wardenPill(state.wardens[0]));
    H.pill(ctx, 400, 268, 'the flow turned — move with it or be seen', 'rgba(90,40,0,0.94)');
    H.pill(ctx, 420, 452, state.blend.pill, 'rgba(4,60,52,0.92)');
    H.nearMiss(ctx, 'DRUMS mask your steps 3 s — the east lane now flows ‹‹ west');
    H.chips(ctx, moveChips(state));
  } else if (state.scene === 4) {
    H.pill(ctx, 300, 238, 'exposed — shoes heard on cobbles · 4 tiles', 'rgba(90,10,10,0.94)');
    H.pill(ctx, 640, 300, recoveryHint(state.blend), 'rgba(4,60,52,0.92)');
    H.pill(ctx, 660, 140, `${state.wardens[1].name} lost you in the crowd — searching the stall corner`);
    H.nearMiss(ctx, nearMissLine('you cut across open cobbles', state.wardens[0]));
    H.chips(ctx, moveChips(state));
  }
  H.footer(ctx);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  step(shot ? 0.016 : dt); draw();
  if (!shot) requestAnimationFrame(frame);
}
step(0.016); draw();
if (!shot) requestAnimationFrame(frame);
window.__parade = { state, SCALE };
