import type { PlacedStem, Range, StemAsset } from './types';

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

/** Returns 1 inside the range, then falls in a straight line to 0 at `falloff` beyond either edge. */
export function band(value: number, [min, max]: Range, falloff: number): number {
  const distance = Math.max(min - value, value - max, 0);
  return Math.max(0, 1 - distance / falloff);
}

export interface Point {
  x: number;
  y: number;
}

/** Bloom centre in cm from the rim centre. A negative y means the bloom sits inside the vase. */
export function headPosition(stem: PlacedStem, vaseHeightCm: number): Point {
  const tilt = toRadians(stem.tiltDeg);
  const y = stem.cutLengthCm * Math.cos(tilt) - vaseHeightCm;
  return { x: stem.rimX + y * Math.tan(tilt), y };
}

export interface PlacedHead extends Point {
  stem: StemAsset;
}

const recolored = new Map<string, StemAsset>();

/** The catalog stem in the color that was chosen for it. The same color always gives the same object, so drawings can be reused. */
export function resolveStem(placed: PlacedStem, stems: readonly StemAsset[]): StemAsset | undefined {
  const stem = stems.find(({ id }) => id === placed.stemId);
  const color = stem?.otherColors?.find(({ id }) => id === placed.colorId);
  if (!stem || !color) return stem;
  const key = `${stem.id}:${color.id}`;
  const known = recolored.get(key) ?? { ...stem, name: `${stem.name}, ${color.name.toLowerCase()}`, colorHex: color.hex };
  recolored.set(key, known);
  return known;
}

export function placeHeads(
  placed: readonly PlacedStem[],
  stems: readonly StemAsset[],
  vaseHeightCm: number,
): PlacedHead[] {
  return placed.flatMap((item) => {
    const stem = resolveStem(item, stems);
    return stem ? [{ stem, ...headPosition(item, vaseHeightCm) }] : [];
  });
}

export function visualMass(stem: StemAsset): number {
  return stem.headCount * stem.headDiameterCm ** 2;
}
