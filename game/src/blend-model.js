// Blend model: you are invisible inside a dense knot moving with the
// flow, and readable the moment you stand still, thin out, or push
// against the parade. Visibility is a ring and a sentence, never a %.
import { densityAt } from './crowd-flow.js';
export function blendState(crowd, you, lane) {
  const faces = densityAt(crowd, you.x, you.y);
  const withFlow = you.vx * lane.dir > 12, against = you.vx * lane.dir < -12;
  const still = Math.abs(you.vx) + Math.abs(you.vy) < 8;
  let level = 'exposed';
  if (faces >= 7 && withFlow) level = 'blended';
  else if (faces >= 4 && !against && !still) level = 'thinning';
  else if (faces >= 7 && still) level = 'thinning';
  return { faces, level, against, still,
    pill: level === 'blended' ? `YOU — blended · ${faces} faces around you`
      : against ? 'YOU — against the flow, one readable face'
      : level === 'thinning' ? `YOU — crowd thinning · ${faces} faces`
      : 'YOU — exposed on open cobbles' };
}
export const BLEND_RING = { blended: '#2ee6c8', thinning: '#ffb02e', exposed: '#ff3b30' };
