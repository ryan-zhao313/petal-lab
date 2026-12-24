import { RULES } from './rules';
import type { PlacedStem } from './types';

export type Lean = NonNullable<PlacedStem['lean']>;

/** Fixed step counts keep the layout identical on every device. */
const PULL_STEPS = 60;
const SETTLE_STEPS = 60;
const PULL_STRENGTH = 0.08;

export interface Disc {
  x: number;
  y: number;
  radius: number;
}

/** Each new stem moves on by an equal turn, so one crossed stem doubles back over its neighbours. */
function bindingAngles(leans: readonly Lean[]): number[] {
  let angle = 0;
  return leans.map((lean) => {
    angle += ((lean === 'cw' ? 1 : -1) * 2 * Math.PI) / leans.length;
    return angle;
  });
}

/** The direction most stems lean. */
export function mainLean(leans: readonly Lean[]): Lean {
  return leans.filter((lean) => lean === 'cw').length * 2 >= leans.length ? 'cw' : 'ccw';
}

export function scoreSpiral(leans: readonly Lean[]) {
  if (leans.length === 0) return { score: 0, crossedCount: 0 };

  const main = mainLean(leans);
  const crossedCount = leans.filter((lean) => lean !== main).length;
  const consistency = 1 - (2 * crossedCount) / leans.length;

  const angles = bindingAngles(leans);
  const pull = Math.hypot(
    angles.reduce((sum, angle) => sum + Math.cos(angle), 0),
    angles.reduce((sum, angle) => sum + Math.sin(angle), 0),
  );
  const spread = leans.length === 1 ? 1 : 1 - pull / leans.length;

  return { score: RULES.spiral.consistencyWeight * consistency + RULES.spiral.spreadWeight * spread, crossedCount };
}

/** Packs stems as discs at the binding point: pull everything inward, then push overlapping pairs apart. */
export function packStems(stems: readonly { lean: Lean; diameterMm: number }[]) {
  const angles = bindingAngles(stems.map(({ lean }) => lean));
  const discs: Disc[] = stems.map(({ diameterMm }, index) => {
    const distance = 4 * (index + 1);
    return { x: Math.cos(angles[index]!) * distance, y: Math.sin(angles[index]!) * distance, radius: diameterMm / 2 };
  });

  for (let step = 0; step < PULL_STEPS + SETTLE_STEPS; step++) {
    if (step < PULL_STEPS) {
      for (const disc of discs) {
        disc.x *= 1 - PULL_STRENGTH;
        disc.y *= 1 - PULL_STRENGTH;
      }
    }
    for (let i = 0; i < discs.length; i++) {
      for (let j = i + 1; j < discs.length; j++) pushApart(discs[i]!, discs[j]!);
    }
  }

  const radius = Math.max(0, ...discs.map((disc) => Math.hypot(disc.x, disc.y) + disc.radius));
  return { discs, diameterMm: radius * 2 };
}

function pushApart(a: Disc, b: Disc) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const distance = Math.hypot(dx, dy);
  const overlap = a.radius + b.radius - distance;
  if (overlap <= 0) return;

  const [unitX, unitY] = distance === 0 ? [1, 0] : [dx / distance, dy / distance];
  a.x -= (unitX * overlap) / 2;
  a.y -= (unitY * overlap) / 2;
  b.x += (unitX * overlap) / 2;
  b.y += (unitY * overlap) / 2;
}
