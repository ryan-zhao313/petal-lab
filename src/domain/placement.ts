import type { Point } from './geometry';
import { HAND_TIED_HANDLE } from './scoreBouquet';
import type { PlacedStem, StemAsset, VasePreset } from './types';

export const MAX_TILT_DEGREES = 70;
/** Pins grip a stem that a vase would let slide, so it can lean almost flat. */
const MAX_PINNED_TILT_DEGREES = 80;

export const maxTilt = (vase: VasePreset | null) => (vase?.pins ? MAX_PINNED_TILT_DEGREES : MAX_TILT_DEGREES);

/** How far below the rim a stem ends: on the pins, at the foot of the vase, or at the end of a hand-tied handle. */
export const stemDepthCm = (vase: VasePreset | null) => vase?.pins?.depthCm ?? (vase ?? HAND_TIED_HANDLE).heightCm;

/** Tilts for new stems, from the middle outward. */
const FAN_TILTS = [0, -20, 20, -40, 40, -10, 10, -30, 30, -52, 52, -5, 5, -25, 25, -46, 46, -15, 15, -35, 35];

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const round = (value: number, places: number) => Number(value.toFixed(places));

/** Stems lean out over the rim, so the crossing point follows the tilt. All hand-tied stems cross at the ribbon. */
function rimXFor(tiltDeg: number, vase: VasePreset | null): number {
  if (!vase) return 0;
  if (vase.pins) return round(vase.pins.x + vase.pins.depthCm * Math.tan((tiltDeg * Math.PI) / 180), 2);
  return round((tiltDeg / MAX_TILT_DEGREES) * (vase.rimDiameterCm / 2 - 0.6), 2);
}

export function tiltStem(placed: PlacedStem, tiltDeg: number, vase: VasePreset | null): PlacedStem {
  const tilt = round(clamp(tiltDeg, -maxTilt(vase), maxTilt(vase)), 1);
  return { ...placed, tiltDeg: tilt, rimX: rimXFor(tilt, vase) };
}

export function cutStem(placed: PlacedStem, stem: StemAsset, cutLengthCm: number): PlacedStem {
  return { ...placed, cutLengthCm: round(clamp(cutLengthCm, stem.minLengthCm, stem.maxLengthCm), 1) };
}

/** Tilts and cuts a stem so its bloom lands as close as possible to `target`. */
export function aimStem(placed: PlacedStem, stem: StemAsset, target: Point, vase: VasePreset | null): PlacedStem {
  const depthCm = stemDepthCm(vase);
  // Low targets would swing the stem wildly, so steer as if the pointer were a little above the rim.
  const steerY = Math.max(target.y, 4);
  let aimed = placed;
  if (vase?.pins) {
    aimed = tiltStem(aimed, (Math.atan2(target.x - vase.pins.x, Math.max(target.y, 1) + depthCm) * 180) / Math.PI, vase);
  } else {
    for (let i = 0; i < 6; i++) {
      aimed = tiltStem(aimed, (Math.atan2(target.x - aimed.rimX, steerY) * 180) / Math.PI, vase);
    }
  }
  const length = (target.y + depthCm) / Math.cos((aimed.tiltDeg * Math.PI) / 180);
  return cutStem(aimed, stem, length);
}

/** Beginners push each stem in from its own side, which crosses them. Fixing that is the point of the spiral lesson. */
export const beginnerLean = (tiltDeg: number) => (tiltDeg < 0 ? 'ccw' : 'cw');

/** Moves every stem to suit a different vase. */
export function moveToVase(stems: readonly PlacedStem[], vase: VasePreset | null): PlacedStem[] {
  return stems.map(({ lean, ...placed }) => ({
    ...tiltStem(placed, placed.tiltDeg, vase),
    ...(!vase && { lean: lean ?? beginnerLean(placed.tiltDeg) }),
  }));
}

export function nextStem(stems: readonly PlacedStem[], stem: StemAsset, vase: VasePreset | null): PlacedStem {
  const last = stems.at(-1);
  const tilt = FAN_TILTS[stems.length % FAN_TILTS.length]!;
  // Another stem of the same flower usually comes from the same bunch, so it keeps the color.
  const colorId = stems.findLast(({ stemId }) => stemId === stem.id)?.colorId;
  const uncut: PlacedStem = {
    stemId: stem.id,
    ...(colorId && { colorId }),
    rimX: 0,
    tiltDeg: 0,
    cutLengthCm: stem.maxLengthCm,
    ...(!vase && { lean: beginnerLean(tilt) }),
  };
  return cutStem(tiltStem(uncut, tilt, vase), stem, last?.cutLengthCm ?? stem.maxLengthCm);
}
