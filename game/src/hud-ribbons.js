// HUD ribbons: top bar, headline, pills, chips, footer. Sparse by
// design — if it is unreadable shrunk, it does not ship.
import { SCALE } from './campaign-atlas.js';
import { drumLabel } from './drum-cues.js';
export function pill(ctx, x, y, text, fill = 'rgba(10,10,28,0.88)', fg = '#fff7e0') {
  ctx.font = 'bold 15px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 20;
  ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, 26, 13); ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,0.65)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = fg; ctx.textBaseline = 'middle'; ctx.fillText(text, x + 10, y + 14);
  return w;
}
export function topBar(ctx, state, wary) {
  ctx.fillStyle = '#120e2e'; ctx.fillRect(0, 0, 1024, 40);
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 21px system-ui, sans-serif'; ctx.textBaseline = 'middle';
  ctx.fillText('THE LANTERN PARADE', 14, 21);
  ctx.fillStyle = '#fff7e0'; ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText(state.hasMask ? '✓ mask lifted · 2 Out the side gate unseen' : '1 Lift the jewelled mask · 2 Out the side gate unseen', 268, 21);
  ctx.fillStyle = '#2ee6c8'; ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('🥁 ' + drumLabel(state.drums), 806, 21);
  if (wary) pill(ctx, 690, 46, `${wary.name} WARY · cools in ${Math.max(1, Math.ceil(wary.cool))} s`, 'rgba(120,53,0,0.92)');
}
export function headline(ctx, text) {
  ctx.font = 'bold 20px system-ui, sans-serif';
  const w = Math.min(760, ctx.measureText(text).width + 28);
  ctx.fillStyle = 'rgba(10,10,28,0.88)'; ctx.beginPath(); ctx.roundRect(14, 48, w, 36, 10); ctx.fill();
  ctx.fillStyle = '#fff7e0'; ctx.textBaseline = 'middle'; ctx.fillText(text, 28, 67);
}
export function footer(ctx) {
  ctx.fillStyle = '#120e2e'; ctx.fillRect(0, 592, 1024, 48);
  ctx.fillStyle = '#cfd3ff'; ctx.font = '13px system-ui, sans-serif'; ctx.textBaseline = 'middle';
  ctx.fillText('WASD · Shift hurry = seen · C confetti · Space slip', 14, 616);
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 14px system-ui, sans-serif';
  const counts = `${SCALE.nights} NIGHTS · ${SCALE.streets} STREETS · ${SCALE.ribbons.toLocaleString('en-US')} RIBBONS · ${SCALE.floats} FLOATS · BOT ${SCALE.nights}/${SCALE.nights} UNSEEN`;
  ctx.fillText(counts, 1024 - ctx.measureText(counts).width - 14, 616);
}
export function chips(ctx, list) {
  let x = 14; ctx.font = 'bold 14px system-ui, sans-serif';
  for (const c of list) {
    const text = `${c.key}  ${c.text}`, w = ctx.measureText(text).width + 22;
    ctx.fillStyle = 'rgba(10,10,28,0.9)'; ctx.beginPath(); ctx.roundRect(x, 552, w, 30, 9); ctx.fill();
    ctx.strokeStyle = '#2ee6c8'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#fff7e0'; ctx.textBaseline = 'middle'; ctx.fillText(text, x + 11, 568);
    x += w + 10;
  }
}
export function nearMiss(ctx, text) {
  ctx.font = 'bold 17px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 28;
  ctx.fillStyle = 'rgba(90,10,10,0.92)'; ctx.beginPath(); ctx.roundRect(512 - w / 2, 510, w, 34, 10); ctx.fill();
  ctx.fillStyle = '#ffe9c9'; ctx.textBaseline = 'middle'; ctx.fillText(text, 512 - w / 2 + 14, 528);
}
