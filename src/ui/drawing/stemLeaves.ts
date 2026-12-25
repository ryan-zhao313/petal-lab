import type { StemAsset } from '../../domain/types';
import { STEM_GREEN } from './flowerHeads';
import { leaf, petalPath, polar, sheet, smooth, strip, type Piece, type Pt } from './paperShapes';

/** Leaves that join the stem at one height, in cm below the bloom's middle. */
export interface LeafNode {
  joinY: number;
  pieces: Piece[];
}

type Greens = readonly [light: string, dark: string];
const FRESH: Greens = ['#93cc8b', '#74b87a'];
const DEEP: Greens = ['#84c088', '#66a974'];
const GRAY: Greens = ['#b2d4bf', '#93bfa9'];
const LIME: Greens = ['#b7d982', '#9ac76a'];

const SIDES = [-1, 1] as const;
type Side = (typeof SIDES)[number];
const greenOf = (greens: Greens, side: Side) => greens[side < 0 ? 0 : 1];

type LeafShape = (y: number, side: Side) => Piece[];

interface SimpleOptions {
  /** Degrees from straight up. */
  lean?: number;
  bend?: number;
  teeth?: number;
  heart?: number;
  peak?: number;
  /** Length of the leaf's own stalk, in cm. */
  stalk?: number;
}

const simple =
  (length: number, width: number, greens: Greens, { lean = 58, bend = 0, stalk = 0, ...shape }: SimpleOptions = {}): LeafShape =>
  (y, side) => {
    const start = polar(stalk, side * lean, [0, y]);
    return [
      ...(stalk ? [strip(smooth([[0, y + 0.3], start], false), STEM_GREEN, 0.28)] : []),
      leaf(start, polar(length, side * (lean + (stalk ? 6 : 0)), start), width, greenOf(greens, side), { bend: side * bend, ...shape }),
    ];
  };

/** Leaflets in pairs along one stalk, with one at the end, as on a rose. */
const feather =
  (size: number, pairs: number, width: number, greens: Greens, teeth: number, lean = 62): LeafShape =>
  (y, side) => {
    const along = (reach: number) => polar(reach * size, side * lean, [0, y]);
    const tip = along(3.4 + (pairs - 1) * 1.6);
    const leaflet = (from: Pt, angle: number, length: number, green: string) =>
      leaf(from, polar(length * size, side * angle, from), width * size, green, { teeth: teeth * size });
    return [
      strip(smooth([[0, y + 0.4], along(1.6), tip], false), STEM_GREEN, 0.24),
      ...Array.from({ length: pairs }, (_, i) => along(1.7 + i * 1.7)).flatMap((from) => [
        leaflet(from, lean - 62, 2.5, greens[1]),
        leaflet(from, lean + 58, 2.4, greens[0]),
      ]),
      leaflet(tip, lean + 2, 3, greenOf(greens, side)),
    ];
  };

/** One leaf cut into fingers, as on a delphinium. */
const hand =
  (length: number, fingers: number, width: number, spread: number, greens: Greens, stalk = 1): LeafShape =>
  (y, side) => {
    const base = polar(stalk, side * 62, [0, y]);
    const cuts = Array.from({ length: fingers }, (_, i) => (i / (fingers - 1) - 0.5) * spread);
    return [
      strip(smooth([[0, y + 0.3], base], false), STEM_GREEN, 0.24),
      sheet(
        cuts.map((cut) => petalPath(base, polar(length * (1 - Math.abs(cut) / 260), side * 66 + cut, base), width, { peak: 0.6 })).join(''),
        greenOf(greens, side),
        0.25,
      ),
    ];
  };

/** Leaves as thin as thread, as on cosmos. */
const threads =
  (length: number, count: number, width: number): LeafShape =>
  (y, side) => [
    strip(
      Array.from({ length: count }, (_, i) => {
        const from = polar((i / count) * length * 0.7, side * 55, [0, y]);
        return smooth([from, polar(length * 0.5, side * (55 + (i % 2 ? 34 : -34)), from)], false);
      }).join('') + smooth([[0, y], polar(length, side * 55, [0, y])], false),
      FRESH[0],
      width,
    ),
  ];

const pairAt = (y: number, shape: LeafShape): LeafNode => ({ joinY: y, pieces: SIDES.flatMap((side) => shape(y, side)) });
const pairs =
  (shape: LeafShape, gap: number, count = 3) =>
  (start: number) =>
    Array.from({ length: count }, (_, i) => pairAt(start + i * gap, shape));
const alternate =
  (shape: LeafShape, gap: number, count = 5) =>
  (start: number) =>
    Array.from({ length: count }, (_, i): LeafNode => ({ joinY: start + i * gap, pieces: shape(start + i * gap, i % 2 ? 1 : -1) }));

const roseLeaves = alternate(feather(1, 1, 0.98, DEEP, 0.12), 3.4, 4);
const tulipLeaves = (start: number): LeafNode[] => [
  {
    joinY: start + 5.5,
    pieces: [
      leaf([0, start + 5.5], [6, start - 4], 1.35, GRAY[1], { bend: -1.6, peak: 0.36 }),
      leaf([0, start + 5.5], [-6.4, start - 2.6], 1.5, FRESH[0], { bend: 1.8, peak: 0.36 }),
    ],
  },
];

/**
 * How leaves grow on each plant. `start` is the first place below the bloom with room for one.
 * Gerbera, amaryllis, calla lily, orchid, craspedia and allium stems are bare, and the greenery draws its own leaves.
 */
const LEAVES: Record<string, (start: number) => LeafNode[]> = {
  rose: roseLeaves,
  'garden-rose': roseLeaves,
  'spray-rose': alternate(feather(0.72, 1, 0.98, DEEP, 0.12), 3, 4),
  peony: alternate(feather(1.25, 1, 0.72, FRESH, 0), 4, 3),
  dahlia: pairs(feather(0.95, 1, 0.95, DEEP, 0.1), 5),
  'pompon-dahlia': pairs(feather(0.8, 1, 0.95, DEEP, 0.1), 4.4),
  hydrangea: pairs(simple(8.5, 2.5, DEEP, { teeth: 0.12, stalk: 0.8, lean: 64 }), 6),
  sunflower: alternate(simple(7.5, 2.7, FRESH, { heart: 1, teeth: 0.14, stalk: 2, lean: 60 }), 4.4),
  lily: alternate(simple(6.4, 0.75, FRESH, { bend: 0.7, lean: 62 }), 1.9, 9),
  'king-protea': alternate(simple(6.4, 1.6, GRAY, { peak: 0.55, stalk: 0.8, lean: 52 }), 2.6, 6),
  carnation: pairs(simple(5.8, 0.36, GRAY, { bend: -1.3, lean: 48 }), 3.6),
  alstroemeria: alternate(simple(5.2, 0.7, FRESH, { bend: 0.8, lean: 60 }), 1.9, 7),
  tulip: tulipLeaves,
  'parrot-tulip': tulipLeaves,
  daffodil: (start) => [
    {
      joinY: start + 7,
      pieces: [leaf([0, start + 7], [3.6, start - 5], 0.5, FRESH[1], { bend: -0.6 }), leaf([0, start + 7], [-3.8, start - 4], 0.55, FRESH[0], { bend: 0.7 })],
    },
  ],
  ranunculus: alternate(hand(3.6, 5, 0.42, 120, LIME), 3.4, 3),
  snapdragon: alternate(simple(4.6, 0.62, FRESH, { lean: 50 }), 1.7, 7),
  chrysanthemum: alternate(hand(3.6, 5, 0.7, 130, DEEP), 2.6, 5),
  anemone: (start) => [
    {
      joinY: start,
      pieces: [
        sheet([-104, -80, -56, 56, 80, 104].map((angle) => petalPath([0, start], polar(3.4, angle, [0, start]), 0.42, { peak: 0.6 })).join(''), LIME[1], 0.2),
        sheet([-92, -66, 66, 92].map((angle) => petalPath([0, start], polar(2.8, angle, [0, start]), 0.4, { peak: 0.6 })).join(''), LIME[0], 0.2),
      ],
    },
  ],
  lisianthus: pairs(simple(4.8, 1.25, GRAY, { lean: 56 }), 4),
  delphinium: alternate(hand(5.4, 5, 0.85, 130, FRESH, 1.8), 4, 4),
  zinnia: pairs(simple(5.6, 1.35, FRESH, { lean: 60 }), 4.4),
  cosmos: pairs(threads(4.8, 5, 0.16), 4),
  scabiosa: pairs(hand(4.4, 3, 0.34, 70, FRESH, 0.6), 4.6),
  'babys-breath': pairs(simple(2.8, 0.28, GRAY, { lean: 46 }), 3.2, 4),
  waxflower: pairs(threads(2.6, 3, 0.2), 1.9, 6),
  statice: alternate(simple(4.4, 0.5, FRESH, { lean: 24 }), 2.6, 5),
  lavender: pairs(simple(4, 0.34, GRAY, { lean: 34 }), 2.4, 4),
  goldenrod: alternate(simple(4.8, 0.52, DEEP, { lean: 56 }), 1.6, 8),
  thistle: alternate(simple(4.6, 0.8, GRAY, { teeth: 0.55, lean: 60 }), 2.8, 5),
  hypericum: pairs(simple(3.8, 1, DEEP, { lean: 58 }), 2.8, 4),
  iris: (start) => [
    {
      joinY: start + 7,
      pieces: [leaf([0, start + 7], [3.4, start - 5], 0.8, FRESH[1], { bend: -0.7 }), leaf([0, start + 7], [-3.8, start - 3], 0.85, FRESH[0], { bend: 0.8 })],
    },
  ],
  stock: alternate(simple(5, 0.6, GRAY, { lean: 48, peak: 0.6 }), 1.9, 6),
  'sweet-pea': pairs(simple(3, 0.85, FRESH, { lean: 54 }), 4, 2),
  hellebore: alternate(hand(4.2, 5, 0.62, 130, DEEP), 3.2, 3),
  astilbe: alternate(feather(0.85, 1, 0.8, FRESH, 0.12), 3.4, 3),
  camellia: alternate(simple(6.4, 1.9, DEEP, { lean: 62 }), 2.4, 5),
};

/** Leaves on the stem, the highest first. `firstJoinY` is where the lowest side stem of a spray joins, or 0 for one bloom. */
export function leafNodes(stem: StemAsset, firstJoinY: number): LeafNode[] {
  const below = stem.headDiameterCm / 2;
  return LEAVES[stem.id]?.(firstJoinY ? firstJoinY + 0.6 : below + Math.max(1.8, below * 0.5)) ?? [];
}
