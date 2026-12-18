// Warden belief: named states with plain-second timers at the warden.
// PATROL -> CURIOUS -> WARY -> HUNT -> SEARCH -> FORGET, and back.
export function makeWarden(name, kind, x, y, angle) {
  return { name, kind, x, y, angle, baseAngle: angle, state: 'PATROL',
    suspicion: 0, timer: 0, cool: 0, lookAway: 0.9 };
}
export function stepWarden(w, seesYou, blend, dt, t) {
  w.angle = w.baseAngle + Math.sin(t * 0.55 + w.x * 0.01) * 0.5;
  if (seesYou && blend.level === 'exposed') { w.suspicion = Math.min(1, w.suspicion + dt * 0.34); w.cool = 6; }
  else if (seesYou && blend.level === 'thinning') { w.suspicion = Math.min(0.75, w.suspicion + dt * 0.16); w.cool = 6; }
  else { w.suspicion = Math.max(0, w.suspicion - dt * 0.20); w.cool = Math.max(0, w.cool - dt); }
  w.state = w.suspicion > 0.92 ? 'HUNT' : w.suspicion > 0.55 ? 'WARY'
    : w.suspicion > 0.25 ? 'CURIOUS' : w.cool > 0 ? 'SEARCH' : 'PATROL';
  return w;
}
export function wardenPill(w) {
  if (w.state === 'WARY') return `${w.name} is WARY · cools in ${Math.max(1, Math.ceil(w.cool))} s`;
  if (w.state === 'SEARCH') return `${w.name} lost your face in the crowd · cools in ${Math.max(1, Math.ceil(w.cool))} s`;
  if (w.state === 'CURIOUS') return `${w.name} is staring · looks away in ${w.lookAway.toFixed(1)} s`;
  if (w.state === 'HUNT') return `${w.name} has your face — break into the crowd!`;
  return `${w.name} watching the open cobbles · looks away in ${w.lookAway.toFixed(1)} s`;
}
