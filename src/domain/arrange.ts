import { catalog } from './catalog';
import { aimStem, FAN_TILTS, nextStem } from './placement';
import { HAND_TIED_HANDLE } from './scoreBouquet';
import type { Bouquet, PlacedStem } from './types';

/** Arranges stems in a rounded dome at a good height for the vase. Earlier stems sit nearer the middle. */
export function arrangeDome(vaseId: string | null, stemIds: readonly string[]): Bouquet {
  const vase = catalog.vases.find(({ id }) => id === vaseId) ?? null;
  const { heightCm, idealHeightRatio } = vase ?? HAND_TIED_HANDLE;
  const domeHeight = heightCm * ((idealHeightRatio[0] + idealHeightRatio[1]) / 2);

  const stems: PlacedStem[] = [];
  for (const [index, stemId] of stemIds.entries()) {
    const stem = catalog.stems.find(({ id }) => id === stemId);
    if (!stem) throw new Error(`Unknown stem: ${stemId}`);
    const tilt = (FAN_TILTS[index % FAN_TILTS.length]! * Math.PI) / 180;
    const radius = stem.headDiameterCm / 2;
    const reach = 1 / Math.hypot(Math.sin(tilt) / (domeHeight * 0.55), Math.cos(tilt) / (domeHeight - radius));
    const target = { x: Math.sin(tilt) * reach, y: Math.cos(tilt) * reach };
    const placed = aimStem(nextStem(stems, stem, vase), stem, target, vase);
    stems.push(vase ? placed : { ...placed, lean: 'cw' });
  }
  return { vaseId, stems };
}
