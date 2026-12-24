import { band, type PlacedHead } from './geometry';
import { RULES } from './rules';
import type { Range } from './types';

const { heightWeight, widthWeight, heightFalloff, widthFalloff } = RULES.proportion;

export function scoreProportion(
  heads: readonly PlacedHead[],
  vaseHeightCm: number,
  idealHeightRatio: Range,
  idealWidthRatio: Range,
) {
  const height = Math.max(0, ...heads.map((head) => head.y + head.stem.headDiameterCm / 2));
  if (height === 0) return { score: 0, heightRatio: 0, widthRatio: 0 };

  const left = Math.min(...heads.map((head) => head.x - head.stem.headDiameterCm / 2));
  const right = Math.max(...heads.map((head) => head.x + head.stem.headDiameterCm / 2));
  const heightRatio = height / vaseHeightCm;
  const widthRatio = (right - left) / height;

  return {
    score:
      heightWeight * band(heightRatio, idealHeightRatio, heightFalloff) + widthWeight * band(widthRatio, idealWidthRatio, widthFalloff),
    heightRatio,
    widthRatio,
  };
}
