import type { ReactNode } from 'react';
import type { StemAsset } from '../../domain/types';
import { branchShape, isBranch } from './branchShapes';
import { HEADS, STEM_GREEN } from './flowerHeads';
import { deepen, leafColor, mixColor, paperColor } from './mixColor';
import { Paper } from './Paper';
import { leaf, place, polar, smooth, strip, tonesOf, type Piece, type Pt } from './paperShapes';
import { leafNodes, type LeafNode } from './stemLeaves';

/**
 * Spray: small blooms on side branches. Sprig: leaves in pairs down the stem. Stack: leaves packed close, hugging the
 * stem. Drape: long leaves that hang. Spike: blooms packed along the tip.
 */
type Layout = 'spray' | 'sprig' | 'stack' | 'drape' | 'spike';

const LAYOUTS: Record<string, Layout> = {
  'baby-blue-eucalyptus': 'stack',
  'gunnii-eucalyptus': 'stack',
  'seeded-eucalyptus': 'sprig',
  'silver-dollar-eucalyptus': 'sprig',
  'willow-eucalyptus': 'drape',
  ruscus: 'sprig',
  salal: 'sprig',
  olive: 'sprig',
  'noble-fir': 'sprig',
  delphinium: 'spike',
  snapdragon: 'spike',
  lavender: 'spike',
  stock: 'spike',
  cymbidium: 'spike',
  pine: 'sprig',
  'bells-of-ireland': 'spike',
};

const BARK: Record<string, string> = { 'curly-willow': '#96713f', 'red-dogwood': '#b3303a', pine: '#8d6a50' };
const barkOf = (stemId: string) => BARK[stemId] ?? '#7d5946';
/** Branches that open their first leaves with their flowers. The others are sold bare. */
const LEAFY_BRANCHES = ['quince', 'cherry-blossom'];

export const hasDrawing = (stemId: string) => stemId in HEADS || isBranch(stemId);

const stalkColor = (stem: StemAsset) => {
  if (isBranch(stem.id) || stem.id in BARK) return barkOf(stem.id);
  return stem.role === 'greenery' ? deepen(leafColor(stem.colorHex), 0.2) : STEM_GREEN;
};

/** A strip of paper for the stalk. */
export function Stalk({ stem, d, width }: { stem: StemAsset; d: string; width: number }) {
  return <path d={d} fill="none" stroke={stalkColor(stem)} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />;
}

/** Side heads hang below the tip, so the drawn top of the stem matches the height used for scoring. */
function placeHeadOnStem(index: number, diameter: number, layout: Layout) {
  if (index === 0) return { x: 0, y: 0, angle: 0, joinY: 0 };
  const side = index % 2 ? -1 : 1;
  const row = Math.ceil(index / 2);
  if (layout === 'spike') {
    const y = index * diameter * 0.5;
    return { x: side * diameter * 0.34, y, angle: side * 18, joinY: y };
  }
  if (layout === 'sprig') {
    const y = row * diameter * 1.15;
    return { x: side * diameter * 0.6, y, angle: side * 52, joinY: y + diameter * 0.35 };
  }
  if (layout === 'stack') {
    const y = row * diameter * 0.74;
    return { x: side * diameter * 0.42, y, angle: side * (50 + ((index * 11) % 17)), joinY: y + diameter * 0.2 };
  }
  if (layout === 'drape') {
    const y = row * diameter * 0.9;
    return { x: side * diameter * 0.12, y, angle: side * (112 + ((index * 23) % 47)), joinY: y };
  }
  const spacing = Math.max(diameter, 2.6);
  const x = side * spacing * (row % 2 ? 0.8 : 0.5);
  const y = row * spacing * 0.6;
  return { x, y, angle: side * 24, joinY: y + Math.min(spacing * 1.5, 6) };
}

/** One long frond, so it loses leaflets near the rim where other stems lose whole heads. */
const FERN = 'leatherleaf-fern';

const headsOf = (stem: StemAsset) =>
  Array.from({ length: stem.headCount }, (_, index) => ({ index, ...placeHeadOnStem(index, stem.headDiameterCm, LAYOUTS[stem.id] ?? 'spray') }));

function branchPieces({ id, headDiameterCm, colorHex }: StemAsset, clearCm: number): Piece[] {
  const { twigs, buds } = branchShape(id);
  const bark = barkOf(id);
  const tones = tonesOf(paperColor(colorHex));
  const lines = twigs
    .filter(([start]) => -start![1] < clearCm)
    .map((twig) =>
      smooth(
        twig.map(([x, y]) => [x, -y] as const),
        false,
      ),
    );
  return [
    strip(lines.join(''), bark, 0.42),
    ...buds
      .filter(({ at }) => -at[1] < clearCm)
      .flatMap(({ at: [x, y], facing }, i) => {
        const turn = (Math.atan2(facing[0], facing[1]) * 180) / Math.PI;
        const young = LEAFY_BRANCHES.includes(id) && i % 3 === 1;
        return [
          ...(young ? [leaf([x, -y], polar(2.7, turn - 75, [x, -y]), 0.55, i % 2 ? '#b7d982' : '#93cc8b')] : []),
          ...place(HEADS[id]?.(tones, i) ?? [], { x, y: -y, turn, scale: headDiameterCm }),
        ];
      }),
  ];
}

function bloomPieces(stem: StemAsset, clearCm: number): Piece[] {
  if (isBranch(stem.id)) return branchPieces(stem, clearCm);
  const tones = tonesOf(stem.role === 'greenery' ? leafColor(stem.colorHex) : paperColor(stem.colorHex));
  const heads = headsOf(stem)
    .filter(({ index, joinY }) => index === 0 || joinY < clearCm)
    .toReversed();
  const joints = heads
    .filter(({ index }) => index > 0)
    .map(({ x, y, joinY }) =>
      smooth(
        [
          [0, joinY],
          [x * 0.6, y + (joinY - y) * 0.55],
          [x, y],
        ],
        false,
      ),
    );
  return [
    ...(joints.length ? [strip(joints.join(''), STEM_GREEN, 0.26)] : []),
    ...heads
      .flatMap(({ index, x, y, angle }) => place(HEADS[stem.id]?.(tones, index) ?? [], { x, y, turn: angle, scale: stem.headDiameterCm }))
      .filter((piece) => stem.id !== FERN || lowestY([piece]) < clearCm),
  ];
}

const pointsOf = (pieces: readonly Piece[]) =>
  pieces.flatMap(({ d }) => Array.from(d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g), ([, x, y]): Pt => [Number(x), Number(y)]));

/** Every point of a leaf must clear the rim, or it would hang over the vase. */
const lowestY = (pieces: readonly Piece[]) => Math.max(...pointsOf(pieces).map(([, y]) => y));
const lowestOf = ({ joinY, pieces }: LeafNode) => Math.max(joinY, lowestY(pieces));

const nodesOf = (stem: StemAsset) => {
  const hasSpray = stem.headCount > 1;
  const joints = headsOf(stem).map(({ joinY }) => joinY);
  return leafNodes(stem, hasSpray ? Math.max(...joints) : 0);
};

/** Drawing a flower is slow enough to feel while dragging, so each picture is made once and reused. */
const drawn = new Map<string, ReactNode>();
function reuse(key: string, draw: () => Piece[]) {
  if (!drawn.has(key)) drawn.set(key, <Paper pieces={draw()} />);
  return drawn.get(key);
}

interface Props {
  stem: StemAsset;
  /** Length of stem above the rim, in cm. Leaves and twigs further down are stripped, as they rot in water. */
  clearCm?: number;
  /** Paler, as things look farther away. */
  isFar?: boolean;
}

const HAZE = '#f4efe6';
const fade = (piece: Piece): Piece =>
  'stroke' in piece ? { ...piece, stroke: mixColor(piece.stroke, HAZE, 0.2) } : { ...piece, fill: mixColor(piece.fill, HAZE, 0.2) };

/** The flowers at the top of a stem, in cm, pointing up from 0,0. */
export function Bloom({ stem, clearCm = Infinity, isFar = false }: Props) {
  const depths = isBranch(stem.id)
    ? branchShape(stem.id)
        .buds.map(({ at }) => -at[1])
        .concat(branchShape(stem.id).twigs.map(([start]) => -start![1]))
    : headsOf(stem).map(({ joinY }) => joinY);
  const shown = stem.id === FERN ? Math.min(12, Math.floor(clearCm)) : depths.filter((depth) => depth < clearCm).length;
  return reuse(`${stem.id} ${stem.colorHex} ${shown} ${isFar}`, () => {
    const pieces = bloomPieces(stem, stem.id === FERN ? shown : clearCm);
    return isFar ? pieces.map(fade) : pieces;
  });
}

/** One flower head without its stem, 1 unit across and centered on 0,0. */
export const Head = ({ stem }: { stem: StemAsset }) => reuse(`head ${stem.id} ${stem.colorHex}`, () => HEADS[stem.id]!(tonesOf(paperColor(stem.colorHex)), 0));

/** The leaves on a flower's stem. In a bouquet they are drawn before every bloom, so none covers a flower. */
export function Leaves({ stem, clearCm = Infinity, most = Infinity }: Props & { most?: number }) {
  const nodes = nodesOf(stem)
    .filter((node) => lowestOf(node) < clearCm - 0.8)
    .slice(0, most);
  return reuse(`leaves ${stem.id} ${nodes.length}`, () => nodes.toReversed().flatMap(({ pieces }) => pieces));
}

/** How far down a stem its portrait looks, in cm, so tall spikes and small sprigs both fill the picture. */
const portraitDepth = (stem: StemAsset) => {
  if (isBranch(stem.id)) return 20;
  if (stem.id === FERN) return 12;
  if (stem.headCount === 1) return stem.headDiameterCm;
  return Math.max(stem.role === 'greenery' ? 8 : 9, stem.headDiameterCm * 2.2);
};

/** What a portrait shows, and the square, in cm, that holds all of it. The stalk ends inside the square too. */
export function portraitOf(stem: StemAsset) {
  const clearCm = portraitDepth(stem);
  const node = nodesOf(stem)[0];
  const points = pointsOf([...bloomPieces(stem, clearCm), ...(node?.pieces ?? [])]);
  const [xs, ys] = [points.map(([x]) => x).concat(0), points.map(([, y]) => y)];
  const [left, right, top] = [Math.min(...xs), Math.max(...xs), Math.min(...ys)];
  const stalkEnd = Math.max(...ys, node ? node.joinY : 0) + (node ? 1 : stem.headDiameterCm * 0.3);
  const size = Math.max(right - left, stalkEnd - top) * 1.08;
  return { clearCm, leafCount: node ? 1 : 0, stalkEnd, viewBox: [(left + right - size) / 2, stalkEnd + size * 0.03 - size, size, size].join(' ') };
}
