import { ribbons, wraps } from './finish';
import { maxTilt } from './placement';
import { ROWS } from './rows';
import type { Bouquet, Catalog, PlacedStem } from './types';

export const MAX_STEMS = 60;
const MAX_RIM_OFFSET_CM = 30;

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;
const isBetween = (value: unknown, min: number, max: number): value is number => typeof value === 'number' && value >= min && value <= max;

/** Checks a bouquet from outside the app (a link or local storage). Returns null when any part is wrong. */
export function parseBouquet(input: unknown, catalog: Catalog): Bouquet | null {
  if (!isRecord(input) || !Array.isArray(input.stems) || input.stems.length > MAX_STEMS) return null;
  const { vaseId } = input;
  const vase = catalog.vases.find(({ id }) => id === vaseId) ?? null;
  if (vaseId !== null && !vase) return null;

  const { wrapId, ribbonId } = input;
  if (wrapId !== undefined && (vaseId !== null || !wraps.some(({ id }) => id === wrapId))) return null;
  if (ribbonId !== undefined && (vaseId !== null || !ribbons.some(({ id }) => id === ribbonId))) return null;

  const stems: PlacedStem[] = [];
  for (const item of input.stems as unknown[]) {
    if (!isRecord(item)) return null;
    const { stemId, rimX, tiltDeg, cutLengthCm, lean, colorId, row } = item;
    const stem = catalog.stems.find(({ id }) => id === stemId);
    if (
      !stem ||
      !isBetween(rimX, -MAX_RIM_OFFSET_CM, MAX_RIM_OFFSET_CM) ||
      !isBetween(tiltDeg, -maxTilt(vase), maxTilt(vase)) ||
      !isBetween(cutLengthCm, stem.minLengthCm, stem.maxLengthCm) ||
      (lean !== undefined && lean !== 'cw' && lean !== 'ccw') ||
      (row !== undefined && !ROWS.some((each) => each === row)) ||
      (colorId !== undefined && !stem.otherColors?.some(({ id }) => id === colorId))
    ) {
      return null;
    }
    stems.push({
      stemId: stem.id,
      rimX,
      tiltDeg,
      cutLengthCm,
      ...(lean && { lean }),
      ...(colorId !== undefined && { colorId: colorId as string }),
      ...(row !== undefined && { row: row as PlacedStem['row'] }),
    });
  }
  return {
    vaseId: vaseId as string | null,
    stems,
    ...(wrapId !== undefined && { wrapId: wrapId as string }),
    ...(ribbonId !== undefined && { ribbonId: ribbonId as string }),
  };
}
