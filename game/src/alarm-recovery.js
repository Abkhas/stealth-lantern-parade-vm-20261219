// Alarm and recovery: a near miss names its cause, its consequence
// and its cool-down seconds. Rejoining a dense knot decays belief.
export function nearMissLine(cause, warden) {
  return `NEAR MISS — ${cause}, ${warden.name} is WARY, cools in ${Math.max(1, Math.ceil(warden.cool || 6))} s`;
}
export function recoveryHint(blend) {
  if (blend.level === 'blended') return 'blended — suspicion cools by name';
  if (blend.level === 'thinning') return 'find a denser knot before a cone lands';
  return 'blend here — break the sightline in the crowd';
}
