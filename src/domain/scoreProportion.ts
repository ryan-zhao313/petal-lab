import { band, type PlacedHead } from './geometry';
import { RULES } from './rules';
import type { Range } from './types';

const { heightWeight, widthWeight, heightFalloff, widthFalloff, leafReach } = RULES.proportion;

export function scoreProportion(
  heads: readonly PlacedHead[],
  vaseHeightCm: number,
  idealHeightRatio: Range,
  idealWidthRatio: Range,
) {
  const height = Math.max(0, ...heads.map((head) => head.y + head.stem.headDiameterCm / 2));
  if (height === 0) return { score: 0, heightRatio: 0, widthRatio: 0, areLeavesWidest: false };

  const heightRatio = height / vaseHeightCm;
  const flowerRatio = widthOf(heads.filter(({ stem }) => stem.role !== 'greenery')) / height;
  const fullRatio = widthOf(heads) / height;
  const maxWidth = idealWidthRatio[1];
  // Leaves can fill a narrow bouquet out, but they only make it too wide once they pass their own, wider limit.
  const widthRatio = Math.max(flowerRatio, Math.min(fullRatio, Math.max(maxWidth, fullRatio / leafReach)));

  return {
    score:
      heightWeight * band(heightRatio, idealHeightRatio, heightFalloff) + widthWeight * band(widthRatio, idealWidthRatio, widthFalloff),
    heightRatio,
    widthRatio,
    areLeavesWidest: widthRatio > flowerRatio,
  };
}

function widthOf(heads: readonly PlacedHead[]): number {
  if (heads.length === 0) return 0;
  const left = Math.min(...heads.map(({ x, stem }) => x - stem.headDiameterCm / 2));
  const right = Math.max(...heads.map(({ x, stem }) => x + stem.headDiameterCm / 2));
  return right - left;
}
