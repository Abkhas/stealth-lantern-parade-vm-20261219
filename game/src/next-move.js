// Next move: three priced options with loss, never step instructions.
// Confetti turns heads but thins the crowd that hides you afterwards.
export function moveChips(state) {
  const w = state.wardens[1] || state.wardens[0];
  return [
    { key: 'C', text: `CONFETTI · heads turn 3.0 s · thins crowd` },
    { key: '→', text: `RIDE FLOW · 6.5 s blended` },
    { key: 'Shift', text: `CUT ACROSS · 2.4 s exposed` },
  ];
}
export function throwConfetti(state) {
  if (state.confetti <= 0) return false;
  state.confetti--; state.confettiUntil = state.t + 3;
  for (const w of state.wardens) { w.baseAngle += 1.9; w.suspicion *= 0.4; }
  state.crowd = state.crowd.filter((_, i) => i % 5 !== 0); // crowd thins
  return true;
}
