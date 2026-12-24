import { visualMass, type PlacedHead } from './geometry';
import { RULES } from './rules';

const WEDGE_COUNT = 7;
const WEDGE_DEGREES = 20;
const { symmetryWeight, coverageWeight, layersWeight, idealLayers, layersFromBlooms } = RULES.silhouette;

export function scoreSilhouette(heads: readonly PlacedHead[]) {
  if (heads.length === 0) return { score: 0, symmetry: 0, coverage: 0, layers: 0, hidden: [], heavySide: null };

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
  const layers = layersOf(heads);
  const hidden = findHidden(heads);
  return {
    score: (symmetryWeight * symmetry + coverageWeight * coverage + layersWeight * layers) * (1 - hidden.length / heads.length),
    symmetry,
    coverage,
    layers,
    hidden,
    heavySide: left > right ? ('left' as const) : ('right' as const),
  };
}

/** 1 when the blooms sit at clearly different heights, 0 when they are all level. Two or three flowers may match. */
function layersOf(heads: readonly PlacedHead[]): number {
  const heights = heads.filter(({ stem }) => stem.role !== 'greenery').map(({ y }) => y);
  if (heights.length < layersFromBlooms) return 1;
  const top = Math.max(...heights);
  return top <= 0 ? 0 : Math.min(1, (top - Math.min(...heights)) / top / idealLayers);
}

/**
 * Places in `heads` of the blooms that can't be seen. A bloom is hidden when its centre sits inside a bloom of the same
 * size or bigger. Leaves are meant to sit behind.
 */
function findHidden(heads: readonly PlacedHead[]): number[] {
  return heads.flatMap((bloom, index) => {
    if (bloom.stem.role === 'greenery') return [];
    const isHidden = heads.some((other, otherIndex) => {
      if (other.stem.role === 'greenery') return false;
      const size = bloom.stem.headDiameterCm;
      const otherSize = other.stem.headDiameterCm;
      const isInFront = otherSize > size || (otherSize === size && otherIndex > index);
      return isInFront && Math.hypot(bloom.x - other.x, bloom.y - other.y) < otherSize / 2;
    });
    return isHidden ? [index] : [];
  });
}
