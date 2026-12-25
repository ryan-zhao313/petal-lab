import { catalog } from './catalog';
import { headPosition, placeHeads, visualMass, type PlacedHead, type Point } from './geometry';
import { aimStem, beginnerLean, nextStem, stemDepthCm } from './placement';
import { rowOf, type Row } from './rows';
import { HAND_TIED_HANDLE } from './scoreBouquet';
import type { Bouquet, PlacedStem, Range, StemAsset, VasePreset } from './types';

const TILTS = Array.from({ length: 27 }, (_, i) => (i - 13) * 4);
/** Layers of the dome, from the outer edge inwards. */
const DEPTHS = [1, 0.84, 0.68, 0.54, 0.4];

/** How far a bouquet strays from a perfect dome: the lean of the first stem, and how much shorter or longer each next one is cut. */
interface Looseness {
  firstTilt: number;
  cuts: readonly number[];
}

const EXACT: Looseness = { firstTilt: 0, cuts: [1] };
/** Nobody cuts every stem to a perfect curve or stands the first one dead center. */
export const BY_HAND: Looseness = { firstTilt: -7, cuts: [1, 0.95, 0.99, 0.92, 1.02] };

/** Leaves frame the bouquet best a little in from the edge. 0 is the middle and 1 is the widest lean. */
const LEAF_SPREAD = 0.8;

/**
 * Arranges stems in a rounded dome at a good height for the vase. Each stem takes the spot with the most room that also
 * keeps the two sides even. Flowers prefer the middle and leaves the edge. An id can name a color, such as `rose:white`.
 */
export function arrangeDome(vaseId: string | null, stemIds: readonly string[], { firstTilt, cuts }: Looseness = EXACT): Bouquet {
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
    const cut = cuts[heads.length % cuts.length]!;
    for (const tilt of heads.length === 0 ? [firstTilt] : TILTS) {
      for (const depth of heads.length === 0 ? [1] : DEPTHS) {
        const target = domePoint(tilt, depth * cut, dome, stem);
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

/** Puts each bloom at its own spot, in cm from the middle of the rim, for shapes that are not a dome. */
export function arrangeAt(vaseId: string, spots: readonly (readonly [idWithColor: string, x: number, y: number])[]): Bouquet {
  const vase = catalog.vases.find(({ id }) => id === vaseId)!;
  const stems = spots.map(([idWithColor, x, y]) => {
    const [stemId, colorId] = idWithColor.split(':');
    const stem = catalog.stems.find(({ id }) => id === stemId)!;
    return { ...aimStem(nextStem([], stem, vase), stem, { x, y }, vase), colorId };
  });
  return { vaseId, stems };
}

/** How high each row reaches, as a share of the tallest bloom. The front row is short, so it covers less. */
const ROW_HEIGHTS: Record<Row, readonly number[]> = { back: [1, 0.9], middle: [0.88, 0.76, 0.64], front: [0.72, 0.58, 0.46, 0.36] };
/** Below this, the tallest bloom is too low to build rows under. */
const LOWEST_TOP_CM = 12;

const BIG_BLOOM_CM = 7;

/** A lily or amaryllis has a second big bloom, down to the left of the first, which needs room of its own. */
function bloomsOf(head: PlacedHead, tiltDeg: number): PlacedHead[] {
  const { x, y, stem } = head;
  if (stem.headCount < 2 || stem.headDiameterCm < BIG_BLOOM_CM) return [head];
  const [left, down, angle] = [stem.headDiameterCm * 0.8, stem.headDiameterCm * 0.6, (tiltDeg * Math.PI) / 180];
  return [head, { stem, x: x - left * Math.cos(angle) - down * Math.sin(angle), y: y + left * Math.sin(angle) - down * Math.cos(angle) }];
}

/** Keeps blooms from hanging over the rim. */
const overRim = ({ y, stem }: PlacedHead) => Math.max(0, stem.headDiameterCm / 2 - y);

/** Blooms in one straight column look stacked by a machine. Wider than this and a full vase gets crowded. */
const COLUMN_CM = 1;
const isInColumn = (x: number, stem: StemAsset, heads: readonly PlacedHead[]) =>
  stem.role !== 'greenery' && heads.some((other) => other.stem.role === stem.role && Math.abs(other.x - x) < COLUMN_CM);

/** A new stem for the player, in the roomiest spot of its row. */
export function addStem(stems: readonly PlacedStem[], stem: StemAsset, vase: VasePreset | null, row?: Row): PlacedStem {
  const fresh: PlacedStem = { ...nextStem(stems, stem, vase), ...(row && { row }) };
  const depthCm = stemDepthCm(vase);
  const heads = placeHeads(stems, catalog.stems, depthCm);
  const top = Math.max(0, ...heads.map(({ y }) => y));
  if (vase?.pins || top < LOWEST_TOP_CM) return fresh;

  const blooms = heads.flatMap((head, i) => bloomsOf(head, stems[i]!.tiltDeg));
  let best = { cost: Infinity, placed: fresh };
  for (const tilt of TILTS) {
    for (const share of ROW_HEIGHTS[rowOf(fresh, stem)]) {
      const angle = (tilt * Math.PI) / 180;
      const placed = aimStem(fresh, stem, { x: Math.sin(angle) * top * share, y: Math.cos(angle) * top * share }, vase);
      const head = { stem, ...headPosition(placed, depthCm) };
      const cost =
        Math.max(...bloomsOf(head, placed.tiltDeg).map((bloom) => placementCost(bloom, tilt, 1, stem, blooms) + overRim(bloom))) +
        (isInColumn(head.x, stem, heads) ? 1 : 0);
      if (cost < best.cost - 1e-9) best = { cost, placed };
    }
  }
  return { ...best.placed, ...(!vase && { lean: beginnerLean(best.placed.tiltDeg) }) };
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
