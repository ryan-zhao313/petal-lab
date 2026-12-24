import { catalog } from './catalog';
import { headPosition, visualMass, type PlacedHead, type Point } from './geometry';
import { aimStem, nextStem } from './placement';
import { HAND_TIED_HANDLE } from './scoreBouquet';
import type { Bouquet, PlacedStem, Range, StemAsset } from './types';

const TILTS = Array.from({ length: 27 }, (_, i) => (i - 13) * 4);
/** Layers of the dome, from the outer edge inwards. */
const DEPTHS = [1, 0.84, 0.68, 0.54, 0.4];

/** Leaves frame the bouquet best a little in from the edge. 0 is the middle and 1 is the widest lean. */
const LEAF_SPREAD = 0.8;

/**
 * Arranges stems in a rounded dome at a good height for the vase. Each stem takes the spot with the most room that also
 * keeps the two sides even. Flowers prefer the middle and leaves the edge. An id can name a color, such as `rose:white`.
 */
export function arrangeDome(vaseId: string | null, stemIds: readonly string[]): Bouquet {
  const vase = catalog.vases.find(({ id }) => id === vaseId) ?? null;
  const { heightCm, idealHeightRatio, idealWidthRatio } = vase ?? HAND_TIED_HANDLE;
  const domeHeight = heightCm * middle(idealHeightRatio);
  const dome = { height: domeHeight, halfWidth: 0.55 * domeHeight * middle(idealWidthRatio) };

  const stems: PlacedStem[] = [];
  const heads: PlacedHead[] = [];
  for (const idWithColor of stemIds) {
    const [stemId, colorId] = idWithColor.split(':');
    const stem = catalog.stems.find(({ id }) => id === stemId);
    if (!stem || (colorId && !stem.otherColors?.some(({ id }) => id === colorId))) throw new Error(`Unknown stem: ${idWithColor}`);

    let best = { cost: Infinity, target: { x: 0, y: domeHeight } };
    for (const tilt of TILTS) {
      for (const depth of heads.length === 0 ? [1] : DEPTHS) {
        const target = domePoint(tilt, depth, dome, stem);
        const cost = placementCost(target, tilt, depth, stem, heads);
        if (cost < best.cost - 1e-9) best = { cost, target };
      }
    }

    const placed = { ...aimStem(nextStem(stems, stem, vase), stem, best.target, vase), colorId };
    stems.push(vase ? placed : { ...placed, lean: 'cw' });
    heads.push({ stem, ...headPosition(placed, heightCm) });
  }
  return { vaseId, stems };
}

const middle = ([min, max]: Range) => (min + max) / 2;

function domePoint(tiltDeg: number, depth: number, dome: { height: number; halfWidth: number }, stem: StemAsset): Point {
  const tilt = (tiltDeg * Math.PI) / 180;
  const radius = stem.headDiameterCm / 2;
  const reach = depth / Math.hypot(Math.sin(tilt) / dome.halfWidth, Math.cos(tilt) / (dome.height - radius));
  return { x: Math.sin(tilt) * reach, y: Math.cos(tilt) * reach };
}

function placementCost(target: Point, tiltDeg: number, depth: number, stem: StemAsset, heads: readonly PlacedHead[]): number {
  const isLeaf = stem.role === 'greenery';
  const spread = Math.abs(tiltDeg) / 52;

  let crowding = 0;
  for (const other of heads) {
    const room = (stem.headDiameterCm + other.stem.headDiameterCm) / 2;
    const distance = Math.hypot(target.x - other.x, target.y - other.y);
    const overlap = Math.max(0, 1 - distance / room);
    const leafCount = Number(isLeaf) + Number(other.stem.role === 'greenery');
    crowding += overlap ** 2 * [12, 2, 8][leafCount]!;
    const isHiding = distance < Math.max(stem.headDiameterCm, other.stem.headDiameterCm) / 2;
    if (isHiding && leafCount !== 1) crowding += 3;
  }

  const mass = visualMass(stem);
  const moment = heads.reduce((sum, head) => sum + visualMass(head.stem) * head.x, 0) + mass * target.x;
  const totalMoment = heads.reduce((sum, head) => sum + visualMass(head.stem) * Math.abs(head.x), 0) + mass * Math.abs(target.x);
  const unevenness = totalMoment === 0 ? 0 : Math.abs(moment) / totalMoment;

  return crowding + unevenness * 0.8 + (isLeaf ? Math.abs(spread - LEAF_SPREAD) : spread * 0.7) + (1 - depth) * 0.8;
}
