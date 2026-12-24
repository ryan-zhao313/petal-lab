import { band, type PlacedHead } from './geometry';
import type { Range } from './types';

const HEIGHT_FALLOFF = 0.8;
const WIDTH_FALLOFF = 0.6;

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
      0.7 * band(heightRatio, idealHeightRatio, HEIGHT_FALLOFF) + 0.3 * band(widthRatio, idealWidthRatio, WIDTH_FALLOFF),
    heightRatio,
    widthRatio,
  };
}
