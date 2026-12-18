// Floats and stalls are moving cover: they block cones, and their
// safe sides glow teal. The jewelled mask rides the lead float.
export function makeFloats() {
  return [
    { x: 300, y: 250, w: 190, h: 92, kind: 'lead mask float', hue: '#7c3aed', mask: true },
    { x: 90, y: 430, w: 150, h: 74, kind: 'dragon float', hue: '#0e7490' },
    { x: 700, y: 120, w: 170, h: 70, kind: 'paper-moon float', hue: '#b45309' },
    { x: 60, y: 110, w: 120, h: 62, kind: 'mask stall', hue: '#9d2c4a' },
    { x: 820, y: 400, w: 130, h: 66, kind: 'tea cart', hue: '#166534' },
  ];
}
export function stepFloats(floats, dt) {
  for (const f of floats) if (f.kind.includes('float')) { f.x += 9 * dt; if (f.x > 1080) f.x = -220; }
}
