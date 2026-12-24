import { visualMass, type PlacedHead } from './geometry';

const WEDGE_COUNT = 7;
const WEDGE_DEGREES = 20;

export function scoreSilhouette(heads: readonly PlacedHead[]) {
  if (heads.length === 0) return { score: 0, symmetry: 0, coverage: 0, heavySide: null };

  let left = 0;
  let right = 0;
  const filledWedges = new Set<number>();
  for (const { stem, x, y } of heads) {
    if (x < 0) left -= visualMass(stem) * x;
    else right += visualMass(stem) * x;

    const degreesFromVertical = (Math.atan2(x, y) * 180) / Math.PI;
    const wedge = Math.round(degreesFromVertical / WEDGE_DEGREES);
    if (Math.abs(wedge) <= (WEDGE_COUNT - 1) / 2) filledWedges.add(wedge);
  }

  const symmetry = left + right === 0 ? 1 : 1 - Math.abs(left - right) / (left + right);
  const coverage = filledWedges.size / Math.min(WEDGE_COUNT, heads.length);
  return {
    score: 0.6 * symmetry + 0.4 * coverage,
    symmetry,
    coverage,
    heavySide: left > right ? ('left' as const) : ('right' as const),
  };
}
