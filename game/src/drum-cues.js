// Drum cues: every ~14 s the drums mask footsteps for 3 s and may
// reverse one lane's flow. Patience changes sound and flow, not sight.
export function makeDrums() { return { nextIn: 4.2, masking: 0, beat: 14 }; }
export function stepDrums(d, lanes, dt) {
  d.nextIn -= dt; d.masking = Math.max(0, d.masking - dt);
  let reversed = -1;
  if (d.nextIn <= 0) {
    d.nextIn = d.beat; d.masking = 3;
    reversed = (Math.random() * lanes.length) | 0;
    lanes[reversed].dir *= -1;
  }
  return reversed;
}
export function drumLabel(d) {
  return d.masking > 0 ? `drums — steps hidden ${d.masking.toFixed(1)} s`
    : `drums in ${d.nextIn.toFixed(1)} s`;
}
