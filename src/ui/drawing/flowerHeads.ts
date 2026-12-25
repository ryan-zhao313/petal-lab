import { lighten } from './mixColor';
import { frill, leaf, petalPath, place, polar, round, sheet, smooth, straight, strip, tonesOf, type Piece, type Pt, type Tones } from './paperShapes';

/** One head in a box one unit wide, centered on 0,0, with the stem below. */
type Head = (tones: Tones, index: number) => Piece[];

export const STEM_GREEN = '#74b07a';
const GOLDEN_ANGLE = 137.5;
const CENTER: Pt = [0, 0];
const range = (count: number) => Array.from({ length: count }, (_, i) => i);
const dots = (points: readonly Pt[], radius: number) => points.map((point) => round(point, radius, radius, 0, 5)).join('');
const spiral = (count: number, radius: number) => range(count).map((i) => polar(radius * Math.sqrt((i + 0.5) / count), i * GOLDEN_ANGLE));

interface RowOptions {
  from?: number;
  peak?: number;
  turn?: number;
  /** Two colors for petals that take turns. */
  fills: readonly [string, string];
  center?: Pt;
}

/** A row of petals cut as two sheets, every other petal on each, so neighbors overlap. */
function row(count: number, reach: number, width: number, { from = 0.05, peak = 0.62, turn = 0, fills, center = CENTER }: RowOptions): Piece[] {
  return [0, 1].map((half) =>
    sheet(
      range(count)
        .filter((i) => i % 2 === half)
        .map((i) => {
          const angle = turn + (i * 360) / count;
          return petalPath(polar(from, angle, center), polar(reach * (1 + 0.05 * Math.sin(i * 4.3 + turn)), angle, center), width, { peak });
        })
        .join(''),
      fills[half as 0 | 1],
    ),
  );
}

/** Broad petals with a folded-back lip, each cut on its own. */
function broad(count: number, reach: number, width: number, depth: number, tones: Tones, turn = 0, lift = 0): Piece[] {
  return range(count).map((i) => {
    const angle = turn + (i * 360) / count;
    const long = reach * (1 + 0.05 * Math.sin(i * 3.1 + turn));
    const wide = width * (1 + 0.06 * Math.cos(i * 2.7 + turn));
    const corners: Pt[] = [
      [0, 0],
      [0.62, 0.4],
      [1, 0.76],
      [0.66, 0.97],
      [0.06, 0.95 + 0.03 * (i % 2)],
      [-0.5, 1.02],
      [-0.98, 0.8],
      [-0.64, 0.42],
    ];
    const [cos, sin] = [Math.cos((angle * Math.PI) / 180), Math.sin((angle * Math.PI) / 180)];
    return sheet(
      smooth(corners.map(([side, out]): Pt => [side * wide * cos + out * long * sin, (side * wide * sin - out * long * cos) * 0.95 - lift])),
      tones(depth + (i % 2) * 0.2),
    );
  });
}

const curl = (radius: number, tones: Tones, center: Pt = CENTER): Piece[] => [
  sheet(round(center, radius), tones(2.1)),
  strip(
    smooth(
      range(13).map((i) => polar(radius * (0.12 + i * 0.062), i * 45, center)),
      false,
    ),
    tones(3.2),
    radius * 0.14,
  ),
];

const rose: Head = (tones) => [
  ...broad(5, 0.5, 0.32, 0.1, tones, 20),
  ...broad(4, 0.37, 0.27, 0.9, tones, 50, 0.02),
  ...broad(3, 0.23, 0.18, 1.6, tones, 10, 0.03),
  ...curl(0.1, tones, [0, -0.03]),
];

const sprayRose: Head = (tones) => [...broad(5, 0.49, 0.33, 0.3, tones, 20), ...broad(3, 0.3, 0.23, 1.1, tones, 50, 0.02), ...curl(0.12, tones, [0, -0.02])];

const gardenRose: Head = (tones) => [
  ...broad(6, 0.5, 0.28, 0.1, tones, 8),
  ...broad(6, 0.4, 0.23, 0.7, tones, 38),
  sheet(round(CENTER, 0.24), tones(1.4)),
  ...range(3).flatMap((i) => curl(0.095, tones, polar(0.11, i * 120 + 12))),
];

const peony: Head = (tones) => [
  ...broad(6, 0.5, 0.28, 1.4, tones, 0),
  ...broad(5, 0.4, 0.25, 0.7, tones, 30),
  ...broad(5, 0.28, 0.17, 0, tones, 5),
  ...row(6, 0.17, 0.07, { from: 0.01, peak: 0.7, fills: [tones(1.6), tones(1.3)] }),
];

const ranunculus: Head = (tones) => [
  ...broad(6, 0.5, 0.29, 1.4, tones, 0),
  ...broad(5, 0.39, 0.25, 0.3, tones, 30),
  ...broad(5, 0.27, 0.18, 1, tones, 10),
  sheet(round(CENTER, 0.11), '#a5c45c'),
];

const lisianthus: Head = (tones) => [...broad(5, 0.5, 0.31, 1.1, tones, 0), ...broad(4, 0.32, 0.23, 0.2, tones, 30), sheet(round(CENTER, 0.085), '#d3da6a')];

const carnation: Head = (tones) =>
  [0.5, 0.38, 0.26, 0.14].map((radius, i) => sheet(frill(CENTER, radius, 13 - i * 2, 0.17, true), tones([1.6, 0.8, 1.3, 0.3][i]!)));

const dahlia: Head = (tones) => [
  ...row(12, 0.5, 0.09, { fills: [tones(1.8), tones(1.5)] }),
  ...row(10, 0.37, 0.085, { turn: 13, fills: [tones(1), tones(0.7)] }),
  ...row(8, 0.23, 0.065, { from: 0.01, turn: 5, fills: [tones(0.3), tones(0.1)] }),
];

const pomponDahlia: Head = (tones) =>
  [0.5, 0.39, 0.28, 0.165].flatMap((reach, i) =>
    row(14 - i * 2, reach, 0.11 - i * 0.014, { from: 0.01, peak: 0.8, turn: i * 14, fills: i % 2 ? [tones(0.4), tones(0.6)] : [tones(1.5), tones(1.2)] }),
  );

const chrysanthemum: Head = (tones) => [
  ...row(14, 0.5, 0.075, { peak: 0.7, turn: 9, fills: [tones(1.5), tones(1.5)] }),
  ...row(12, 0.4, 0.07, { peak: 0.7, fills: [tones(0.7), tones(0.7)] }),
  sheet(round(CENTER, 0.15), '#ccd457'),
];

const gerbera: Head = (tones) => [
  ...row(16, 0.5, 0.068, { peak: 0.72, turn: 7, fills: [tones(1.7), tones(1.7)] }),
  ...row(16, 0.45, 0.064, { peak: 0.72, fills: [tones(0.8), tones(0.8)] }),
  sheet(round(CENTER, 0.16), tones(0)),
  sheet(round(CENTER, 0.1), '#5b3a2a', 0.02),
];

const zinnia: Head = (tones) => [
  ...[0.5, 0.38, 0.25].flatMap((reach, i) =>
    row(12 - i * 2, reach, 0.1 - i * 0.012, { peak: 0.74, turn: i * 15, fills: i % 2 ? [tones(0.6), tones(0.4)] : [tones(1.4), tones(1.1)] }),
  ),
  sheet(round(CENTER, 0.085), '#ffcf3f'),
];

/** A petal with a notched tip. */
const notched = (angle: number, width: number, reach = 0.5) => {
  const corners: Pt[] = [
    [0, -0.04],
    [0.55, -0.3],
    [1, -0.72],
    [0.85, -0.97],
    [0.45, -0.93],
    [0.28, -1],
    [0, -0.93],
    [-0.28, -1],
    [-0.45, -0.93],
    [-0.85, -0.97],
    [-1, -0.72],
    [-0.55, -0.3],
  ];
  const [cos, sin] = [Math.cos((angle * Math.PI) / 180), Math.sin((angle * Math.PI) / 180)];
  return straight(corners.map(([x, y]): Pt => [x * width * cos - y * reach * sin, x * width * sin + y * reach * cos]));
};

const cosmos: Head = (tones) => [
  sheet([45, 135, 225, 315].map((angle) => notched(angle, 0.2)).join(''), tones(1.4)),
  sheet([0, 90, 180, 270].map((angle) => notched(angle, 0.2)).join(''), tones(0.7)),
  sheet(round(CENTER, 0.11), '#f6b92f'),
];

const scabiosa: Head = (tones) => [
  sheet(
    range(7)
      .map((i) => frill(polar(0.31, i * 51.4), 0.19, 5, 0.2))
      .join(''),
    tones(1.4),
  ),
  sheet(
    range(6)
      .map((i) => frill(polar(0.2, i * 60 + 22), 0.15, 5, 0.2))
      .join(''),
    tones(0.5),
  ),
  sheet(round(CENTER, 0.17), tones(-0.8)),
];

const sunflower: Head = (tones) => [
  ...row(13, 0.5, 0.105, { from: 0.14, peak: 0.52, turn: 14, fills: [tones(1.8), tones(1.8)] }),
  ...row(13, 0.46, 0.105, { from: 0.14, peak: 0.52, fills: [tones(0.9), tones(0.6)] }),
  sheet(round(CENTER, 0.2), '#5b3018'),
  sheet(round(CENTER, 0.115), '#8a5230', 0.02),
];

const anemone: Head = (tones) => [
  ...broad(4, 0.5, 0.28, 1.5, tones, 45),
  ...broad(4, 0.46, 0.25, 0.6, tones, 0),
  sheet(round(CENTER, 0.14), tones(-1.6), 0.015),
  sheet(round(CENTER, 0.085), '#2b2140'),
];

const hydrangea: Head = (tones) => {
  const florets = spiral(15, 0.39).toReversed();
  return [
    sheet(round(CENTER, 0.47, 0.45), tones(1.8)),
    ...florets.map((center, i) =>
      sheet(
        range(4)
          .map((k) => petalPath(center, polar(0.17, k * 90 + i * 35, center), 0.085, { peak: 0.62 }))
          .join(''),
        tones([0.2, 0.9, 1.4][i % 3]!),
        0.02,
      ),
    ),
    sheet(dots(florets, 0.02), '#fff6d8', 0),
  ];
};

const stamens = (count: number, reach: number, line: string, tip: string, turn = 0): Piece[] => [
  strip(
    range(count)
      .map((i) => straight([CENTER, polar(reach, turn + (i * 360) / count)], false))
      .join(''),
    line,
    0.014,
  ),
  sheet(
    range(count)
      .map((i) => round(polar(reach, turn + (i * 360) / count), 0.026, 0.018, 0, 6))
      .join(''),
    tip,
    0.01,
  ),
];

const lily: Head = (tones) => {
  const petals = (turn: number, width: number, fill: string, stripe: string) =>
    [0, 120, 240].flatMap((angle) => [
      sheet(petalPath(CENTER, polar(0.5, angle + turn), width, { peak: 0.52 }), fill),
      sheet(petalPath(polar(0.05, angle + turn), polar(0.4, angle + turn), 0.024, { peak: 0.4 }), stripe, 0),
    ]);
  return [...petals(60, 0.115, tones(1.6), tones(0.9)), ...petals(0, 0.135, tones(0.8), tones(0)), ...stamens(6, 0.2, '#dbe3a4', '#8a3f1f', 25)];
};

const amaryllis: Head = (tones) => [
  ...[60, 180, 300].map((angle) => sheet(petalPath(CENTER, polar(0.5, angle), 0.2, { peak: 0.56 }), tones(1.7))),
  ...[0, 120, 240].map((angle) => sheet(petalPath(CENTER, polar(0.5, angle), 0.21, { peak: 0.56 }), tones(0.9))),
  sheet(
    range(6)
      .map((i) => petalPath(CENTER, polar(0.2, i * 60), 0.03))
      .join(''),
    lighten(tones(0), 0.45),
    0,
  ),
  sheet(round(CENTER, 0.05), '#a9c46a', 0),
  ...stamens(5, 0.21, '#fff3e0', '#f6cf55', 14),
];

const alstroemeria: Head = (tones) => [
  ...[0, 120, 240].map((angle) => sheet(petalPath(CENTER, polar(0.5, angle), 0.17, { peak: 0.68 }), tones(1.1))),
  ...[60, 300].map((angle) => sheet(petalPath(CENTER, polar(0.49, angle), 0.1, { peak: 0.6 }), lighten(tones(0), 0.35))),
  sheet(petalPath(CENTER, polar(0.46, 180), 0.09, { peak: 0.6 }), tones(0.5)),
  sheet(round(CENTER, 0.05), '#ffd257'),
];

const daffodil: Head = (tones) => [
  ...[60, 180, 300].map((angle) => sheet(petalPath(CENTER, polar(0.5, angle), 0.15, { peak: 0.5 }), tones(1.3))),
  ...[0, 120, 240].map((angle) => sheet(petalPath(CENTER, polar(0.5, angle), 0.155, { peak: 0.5 }), tones(0.4))),
  sheet(frill(CENTER, 0.23, 10, 0.13), '#f58a1f', 0.07),
  sheet(frill(CENTER, 0.165, 9, 0.1), '#d9680f', 0.01),
  sheet(round(CENTER, 0.08), '#a84a0a', 0),
  sheet(
    dots(
      range(5).map((i) => polar(0.035, i * 72)),
      0.02,
    ),
    '#ffd257',
    0,
  ),
];

/** Half of a cup, which is flipped for the other side. */
const CUP: readonly Pt[] = [
  [0, 0.5],
  [-0.24, 0.46],
  [-0.41, 0.26],
  [-0.42, 0],
  [-0.38, -0.24],
  [-0.43, -0.47],
  [-0.24, -0.34],
  [-0.06, -0.06],
  [0.05, 0.22],
];
const flip = (points: readonly Pt[]) => points.map(([x, y]): Pt => [-x, y]);

const tulip: Head = (tones) => {
  const back: Pt[] = [
    [0, 0.3],
    [-0.26, 0.05],
    [-0.24, -0.3],
    [-0.15, -0.5],
    [-0.03, -0.28],
  ];
  return [
    sheet(smooth(back), tones(2.8)),
    sheet(smooth(flip(back)), tones(2.8)),
    sheet(smooth(flip(CUP)), tones(1.7)),
    sheet(smooth(CUP), tones(1)),
    sheet(petalPath([0, 0.5], [0, -0.43], 0.24, { peak: 0.4 }), tones(0.2)),
  ];
};

const parrotTulip: Head = (tones) => {
  const ragged = (angle: number, width: number, reach: number) => {
    const corners: Pt[] = [
      [0, 0],
      [0.7, 0.2],
      [1, 0.45],
      [0.8, 0.56],
      [1.08, 0.66],
      [0.7, 0.74],
      [0.86, 0.88],
      [0.42, 0.85],
      [0.3, 1],
      [0.05, 0.88],
      [-0.25, 1.02],
      [-0.36, 0.84],
      [-0.8, 0.9],
      [-0.66, 0.72],
      [-1.04, 0.62],
      [-0.82, 0.52],
      [-1, 0.4],
      [-0.7, 0.18],
    ];
    const [cos, sin] = [Math.cos((angle * Math.PI) / 180), Math.sin((angle * Math.PI) / 180)];
    return straight(corners.map(([x, y]): Pt => [x * width * cos + y * reach * sin, 0.46 + x * width * sin - y * reach * cos]));
  };
  const flame = (angle: number, color: string) => sheet(petalPath(polar(0.1, angle, [0, 0.46]), polar(0.7, angle, [0, 0.46]), 0.032, { peak: 0.45 }), color, 0);
  return [
    sheet(ragged(-34, 0.2, 0.9), tones(2.1)),
    sheet(ragged(34, 0.2, 0.9), tones(2.1)),
    sheet(ragged(0, 0.22, 0.95), tones(1.6)),
    sheet(ragged(17, 0.22, 0.88), tones(1)),
    flame(17, '#86b04e'),
    sheet(ragged(-17, 0.22, 0.86), tones(0.4)),
    flame(-17, '#ffd257'),
  ];
};

const kingProtea: Head = (tones) => [
  ...row(12, 0.5, 0.08, { from: 0.12, peak: 0.55, turn: 12, fills: [tones(1.9), tones(1.6)] }),
  ...row(12, 0.41, 0.075, { from: 0.12, peak: 0.55, fills: [tones(0.7), tones(0.4)] }),
  sheet(round(CENTER, 0.2), '#f9e4dc'),
  ...row(8, 0.13, 0.034, { from: 0.01, fills: ['#ffffff', '#fbeee6'] }),
];

const snapdragon: Head = (tones, index) => {
  const colors: Tones = index < 2 ? tonesOf('#a3bf5c') : tones;
  return [
    sheet(round([-0.2, -0.16], 0.29, 0.32) + round([0.2, -0.16], 0.29, 0.32), colors(1.3)),
    sheet(round([-0.23, 0.2], 0.23, 0.24) + round([0.23, 0.2], 0.23, 0.24) + round([0, 0.27], 0.22, 0.22), colors(0.4)),
    sheet(round([0, 0.06], 0.13, 0.09), index < 2 ? colors(0.8) : '#ffd257', 0.02),
  ];
};

const delphinium: Head = (tones, index) => [
  sheet(
    range(5)
      .map((i) => petalPath(CENTER, polar(0.62, i * 72 + index * 25), 0.28, { peak: 0.62 }))
      .join(''),
    tones(index % 2 ? 1.3 : 0.6),
  ),
  sheet(round(CENTER, 0.13), '#fff9ee', 0),
];

const lavender: Head = (tones, index) => [
  sheet([-42, 42].map((angle) => petalPath([0, 0.4], polar(0.95, angle, [0, 0.4]), 0.24, { peak: 0.6 })).join(''), tones([1.8, 1.2, 1.5][index % 3]!), 0.07),
  sheet(petalPath([0, 0.48], [0, -0.55], 0.26, { peak: 0.6 }), tones([0.2, 0.7, 0.4][index % 3]!), 0.07),
];

/** Small flowers held on their own thin stalks, all joined at the bottom of the box. */
const bunch = (points: readonly Pt[], width: number) =>
  strip(
    points
      .map(([x, y]) =>
        smooth(
          [
            [0, 0.5],
            [x * 0.55, 0.2 + y * 0.3],
            [x, y],
          ],
          false,
        ),
      )
      .join(''),
    STEM_GREEN,
    width,
  );

const babysBreath: Head = (tones) => {
  const points: Pt[] = [
    [-0.33, -0.08],
    [0.34, -0.02],
    [-0.02, -0.34],
    [-0.1, 0.06],
    [0.23, -0.3],
    [-0.26, -0.33],
  ];
  return [
    bunch(points, 0.03),
    ...points.map((point, i) =>
      sheet(
        range(5)
          .map((k) => petalPath(point, polar(0.16, k * 72 + i * 20, point), 0.075, { peak: 0.66 }))
          .join(''),
        tones(i % 2 ? 1.3 : 0.4),
        0.05,
      ),
    ),
    sheet(dots(points, 0.03), '#d8d49a', 0),
  ];
};

const waxflower: Head = (tones, index) => [
  ...row(5, 0.5, 0.21, { peak: 0.66, turn: index * 31, fills: [tones(0.9), tones(0.3)] }),
  sheet(round(CENTER, 0.14), '#b03a63', 0.03),
  sheet(round(CENTER, 0.06), '#ffd257', 0),
];

const statice: Head = (tones) => {
  const points: Pt[] = [
    [-0.36, 0],
    [0.36, -0.02],
    [-0.22, -0.26],
    [0.22, -0.28],
    [0, -0.38],
    [-0.12, 0.02],
    [0.13, 0],
  ];
  return [
    bunch(points, 0.04),
    ...points.map((point, i) => sheet(frill(point, 0.185, 5, 0.24), tones([1.7, 1.5, 1, 1.2, 0.6, 0.9, 0.4][i]!), 0.05)),
    sheet(points.map((point) => frill(point, 0.06, 5, 0.3)).join(''), '#fffaf0', 0.02),
  ];
};

const goldenrod: Head = (tones) => {
  const plume = range(18).map((i): Pt => {
    const along = i / 17;
    const side = i % 2 ? 1 : -1;
    return [side * (0.05 + along * 0.36) + along * along * 0.12, 0.28 - along * 0.68 + (side > 0 ? 0.09 : 0)];
  });
  return [
    strip(
      smooth(
        [
          [0, 0.5],
          [-0.06, 0.1],
          [-0.3, -0.35],
        ],
        false,
      ) +
        smooth(
          [
            [0, 0.5],
            [0.1, 0.1],
            [0.44, -0.26],
          ],
          false,
        ),
      STEM_GREEN,
      0.04,
    ),
    ...[1.6, 1, 0.3].map((depth, k) =>
      sheet(
        plume
          .filter((_, i) => i % 3 === k)
          .map((point, i) => round(point, 0.1 - (i % 2) * 0.02))
          .join(''),
        tones(depth),
        0.05,
      ),
    ),
  ];
};

const thistle: Head = (tones) => [
  sheet(
    range(9)
      .map((i) => petalPath(CENTER, polar(0.5, i * 40), 0.05, { peak: 0.25 }))
      .join(''),
    tones(1.9),
  ),
  sheet(
    range(9)
      .map((i) => petalPath(CENTER, polar(0.42, i * 40 + 20), 0.05, { peak: 0.25 }))
      .join(''),
    tones(0.5),
  ),
  sheet(round([0, -0.05], 0.17, 0.22), tones(1.2), 0.07),
  strip(
    [-0.17, -0.09, -0.01, 0.07]
      .map((y) =>
        straight(
          [
            [-0.13, y + 0.03],
            [0, y - 0.03],
            [0.13, y + 0.03],
          ],
          false,
        ),
      )
      .join(''),
    tones(-0.6),
    0.022,
  ),
];

const hypericum: Head = (tones) => {
  const berries: Pt[] = [
    [-0.28, 0],
    [0.28, 0.04],
    [0, -0.24],
  ];
  return [
    bunch(berries, 0.05),
    ...berries.flatMap(([x, y], i) => [
      sheet([-62, 62, 0].map((angle) => petalPath([x, y + 0.14], polar(angle ? 0.3 : 0.12, angle, [x, y + 0.14]), 0.07)).join(''), '#8fc487', 0.04),
      sheet(petalPath([x, y + 0.2], [x, y - 0.27], 0.17, { peak: 0.44 }), tones(1 + i * 0.25), 0.06),
      sheet(round([x - 0.05, y - 0.03], 0.035, 0.07, 0, 6), tones(-0.8), 0),
    ]),
  ];
};

const foliage =
  (from: Pt, to: Pt, width: number, shades: readonly number[] = [0.7, 1.4]): Head =>
  (tones, index) => [{ ...leaf(from, to, width, tones(shades[index % shades.length]!), { peak: 0.42 }), lift: 0.08 }];

const roundLeaf: Head = (tones, index) => foliage([0, 0.46], [0, -0.48], 0.47, [0.4, 1, 1.5])(tones, index);

const stackedLeaf: Head = (tones, index) => foliage([0, 0.4], [0, -0.5], 0.5, [1.5, 1, 0.5, 0.2])(tones, index);

const unevenLeaf: Head = (tones, index) => {
  const size = 0.75 + ((index * 7) % 5) * 0.11;
  return foliage([0, 0.6 * size], [0, -0.55 * size], 0.36 * size, [0.3, 1, 1.5])(tones, index);
};

const seededSprig: Head = (tones, index) => {
  if (index % 3 !== 1) return foliage([0, 0.7], [0, -0.8], 0.3)(tones, index);
  const seeds: Pt[] = [
    [0, -0.42],
    [-0.24, -0.26],
    [0.24, -0.28],
    [-0.14, 0],
    [0.16, 0.02],
  ];
  return [bunch(seeds, 0.045), sheet(seeds.map(([x, y]) => petalPath([x, y + 0.15], [x, y - 0.2], 0.12, { peak: 0.36 })).join(''), '#a9bd62', 0.05)];
};

const hangingLeaf: Head = (tones, index) => {
  const side = index % 4 > 1 ? -1 : 1;
  return [{ ...leaf([0, 0], [side * 0.2, -1.9], 0.17, tones([0.4, 1.2, 0.8][index % 3]!), { bend: side * -0.25 }), lift: 0.08 }];
};

const fern: Head = (tones) => [
  strip('M0 1.6L0 -0.3', tones(1.8), 0.05),
  ...range(9).flatMap((i) => {
    const reach = 0.14 + 0.062 * i;
    const y = -0.32 + i * 0.205;
    return [-1, 1].map((side) => ({ ...leaf([0, y + 0.06], [side * reach, y - reach * 0.32], 0.07, tones(side < 0 ? 0.6 : 1.2)), lift: 0.03 }));
  }),
  { ...leaf([0, -0.16], [0, -0.5], 0.08, tones(0.6)), lift: 0.03 },
];

const firTwig: Head = (tones, index) => [
  strip('M0 0.6L0 -0.4', '#a58468', 0.055),
  sheet(
    range(5)
      .flatMap((i) => [-1, 1].map((side) => petalPath([0, 0.52 - i * 0.19], [side * (0.4 - i * 0.035), 0.24 - i * 0.19], 0.06, { peak: 0.5 })))
      .join('') + petalPath([0, -0.3], [0, -0.68], 0.06),
    tones(index % 2 ? 0.6 : 1.1),
    0.05,
  ),
];

const catkin: Head = (tones, index) => [
  sheet(petalPath([0, 0.12], [0, -0.82], 0.24, { peak: 0.46 }), tones(index % 3 ? 1 : 0.2), 0.08),
  sheet(petalPath([-0.05, -0.05], [-0.06, -0.62], 0.07, { peak: 0.5 }), tones(-1), 0),
  sheet(
    smooth([
      [-0.24, -0.02],
      [-0.16, 0.2],
      [0.16, 0.2],
      [0.24, -0.02],
      [0, 0.07],
    ]),
    '#7b4b36',
    0.05,
  ),
];

const blossom =
  (count: number, width: number, eye: string): Head =>
  (tones, index) => [...row(count, 0.52, width, { peak: 0.62, turn: index * 23, fills: [tones(0.9), tones(0.3)] }), sheet(round(CENTER, 0.1), eye, 0.02)];

const cherry: Head = (tones, index) => [
  sheet(
    range(5)
      .map((i) => notched(i * 72 + index * 23, 0.18, 0.52))
      .join(''),
    tones(index % 2 ? 0.9 : 0.2),
  ),
  strip(
    range(5)
      .map((i) => straight([CENTER, polar(0.2, i * 72 + 36)], false))
      .join(''),
    tones(3),
    0.022,
  ),
  sheet(round(CENTER, 0.08), tones(2.6), 0),
];

const berry: Head = (tones, index) => [sheet(round(CENTER, 0.47), tones(index % 3 ? 1 : 1.5), 0.1), sheet(round([-0.14, -0.16], 0.11), tones(-1.2), 0)];

/** Three petals stand up and three fall, each fall with a yellow flash. */
const iris: Head = (tones) => {
  const fall = (angle: number, reach: number, width: number, depth: number) => [
    sheet(petalPath([0, -0.02], polar(reach, angle, [0, -0.02]), width, { peak: 0.68 }), tones(depth)),
    sheet(petalPath([0, 0], polar(reach * 0.62, angle), width * 0.32, { peak: 0.6 }), '#ffcf3f', 0),
  ];
  return [
    sheet(petalPath([0, 0.06], [0, -0.5], 0.17, { peak: 0.62 }), tones(1.9)),
    ...fall(116, 0.5, 0.17, 1.3),
    ...fall(-116, 0.5, 0.17, 1.3),
    sheet(petalPath([0.02, 0.05], [0.24, -0.46], 0.13, { peak: 0.6, bend: 0.05 }), tones(0.7)),
    sheet(petalPath([-0.02, 0.05], [-0.24, -0.46], 0.13, { peak: 0.6, bend: -0.05 }), tones(0.4)),
    ...fall(180, 0.5, 0.2, 0.8),
  ];
};

/** One rolled petal around a yellow spike. */
const calla: Head = (tones) =>
  place(
    [
      sheet(
        smooth([
          [0, 0.78],
          [-0.13, 0.4],
          [-0.38, 0.02],
          [-0.42, -0.26],
          [-0.16, -0.38],
          [0.2, -0.6],
          [0.43, -0.42],
          [0.4, -0.1],
          [0.16, 0.34],
        ]),
        tones(1.5),
      ),
      sheet(
        smooth([
          [-0.36, -0.2],
          [-0.12, -0.31],
          [0.2, -0.5],
          [0.36, -0.36],
          [0.3, -0.12],
          [0.04, 0.1],
          [-0.24, 0.02],
        ]),
        tones(2.5),
        0,
      ),
      sheet(petalPath([0.03, 0.12], [0.1, -0.36], 0.05, { peak: 0.5 }), '#f6c23c', 0.02),
      sheet(
        smooth([
          [0, 0.78],
          [-0.13, 0.4],
          [-0.4, -0.02],
          [-0.4, -0.2],
          [-0.2, 0],
          [0.06, 0.09],
          [0.32, -0.12],
          [0.4, -0.12],
          [0.16, 0.34],
        ]),
        tones(0.5),
      ),
    ],
    { y: 0.05, scale: 0.88 },
  );

const orchid: Head = (tones) => [
  ...[0, 128, 232].map((angle) => sheet(petalPath(CENTER, polar(0.5, angle), 0.13, { peak: 0.56 }), tones(1.4))),
  ...[66, 294].map((angle) => sheet(petalPath(CENTER, polar(0.5, angle), 0.15, { peak: 0.58 }), tones(0.5))),
  sheet(
    smooth([
      [0, -0.02],
      [0.13, 0.06],
      [0.17, 0.24],
      [0, 0.36],
      [-0.17, 0.24],
      [-0.13, 0.06],
    ]),
    '#c9406b',
  ),
  sheet(round([0, 0.03], 0.07, 0.09), '#ffd257', 0.02),
];

const stock: Head = (tones, index) =>
  index < 2
    ? [sheet(round(CENTER, 0.36), '#a3bf5c'), sheet(round([0, -0.08], 0.2), tones(0.6))]
    : [
        sheet(frill(CENTER, 0.62, 6, 0.2), tones(index % 2 ? 1.5 : 1.1)),
        sheet(frill([0, -0.02], 0.4, 5, 0.22), tones(0.4)),
        sheet(round(CENTER, 0.1), '#e6e08a', 0),
      ];

const sweetPea: Head = (tones, index) => {
  const lean = index % 2 ? 0.05 : -0.05;
  return [
    sheet(
      smooth([
        [0, 0.34],
        [-0.3, 0.2],
        [-0.5, -0.08],
        [-0.4, -0.4],
        [-0.14, -0.38],
        [lean, -0.48],
        [0.18, -0.38],
        [0.42, -0.38],
        [0.5, -0.06],
        [0.3, 0.2],
      ]),
      tones(0.5),
    ),
    sheet(
      smooth([
        [0, 0.36],
        [-0.24, 0.16],
        [-0.2, -0.12],
        [0, -0.04],
        [0.2, -0.12],
        [0.24, 0.16],
      ]),
      tones(1.6),
    ),
    sheet(petalPath([0, 0.38], [0, 0], 0.09, { peak: 0.5 }), tones(0), 0.02),
  ];
};

const hellebore: Head = (tones) => [
  ...broad(5, 0.5, 0.3, 0.6, tones, 0),
  sheet(
    range(9)
      .map((i) => petalPath(polar(0.06, i * 40), polar(0.2, i * 40), 0.04))
      .join(''),
    '#a9c46a',
    0.02,
  ),
  ...stamens(9, 0.13, '#f3efc6', '#f6dc7a', 20),
];

const craspedia: Head = (tones) => [sheet(round(CENTER, 0.49, 0.48), tones(1.5)), sheet(dots(spiral(34, 0.43), 0.055), tones(0.2), 0.02)];

const allium: Head = (tones) => [
  sheet(round(CENTER, 0.4), tones(2)),
  ...[1.4, 0.4].map((depth, half) =>
    sheet(
      spiral(46, 0.45)
        .filter((_, i) => i % 2 === half)
        .map((center) => frill(center, 0.085, 5, 0.52, true))
        .join(''),
      tones(depth),
      0.02,
    ),
  ),
];

/** A soft plume of tiny flowers, wide at the foot. */
const astilbe: Head = (tones) => {
  const sprays = range(7).flatMap((i) => [-1, 1].map((side) => ({ side, y: 0.62 - i * 0.16, reach: 0.4 - i * 0.052 })));
  const fluff = sprays.flatMap(({ side, y, reach }) => range(4).map((k): Pt => [(side * reach * (k + 0.6)) / 4, y - k * 0.045]));
  return [
    strip('M0 0.95L0 -0.3', STEM_GREEN, 0.03),
    ...[1.6, 1, 0.3].map((depth, third) =>
      sheet(
        fluff
          .filter((_, i) => i % 3 === third)
          .map((point, i) => round(point, 0.085 - (i % 2) * 0.015))
          .join(''),
        tones(depth),
        0.03,
      ),
    ),
    sheet(petalPath([0, -0.2], [0, -0.5], 0.06, { peak: 0.4 }), tones(0.6), 0.03),
  ];
};

const camellia: Head = (tones) => [
  ...broad(6, 0.5, 0.29, 1, tones, 0),
  ...broad(4, 0.32, 0.23, 0.2, tones, 40),
  sheet(round(CENTER, 0.14), '#fff3d0', 0.03),
  sheet(dots(spiral(13, 0.11), 0.026), '#f0b32c', 0),
];

/** A tuft of long needles. */
const pineTuft: Head = (tones, index) => [
  sheet(
    range(11)
      .map((i) => petalPath([0, 0.3], polar(0.86 - Math.abs(i - 5) * 0.035, (i - 5) * 17, [0, 0.3]), 0.026))
      .join(''),
    tones(index % 2 ? 0.5 : 1.2),
    0.03,
  ),
  sheet(round([0, 0.28], 0.07, 0.12), '#a58468', 0.03),
];

/** One long, broad leaf that tips over a little at the end. */
const blade: Head = (tones) => [{ ...leaf([0, 1.3], [0.12, -0.5], 0.42, tones(0.9), { bend: -0.12, peak: 0.52 }), lift: 0.05 }];

/** Green cups that open sideways, each with a speck of white inside. */
const bell: Head = (tones, index) => {
  if (index === 0) return [sheet(round(CENTER, 0.34), tones(1.5))];
  return [
    sheet(
      smooth([
        [0, 0.42],
        [-0.5, 0.02],
        [-0.44, -0.42],
        [0, -0.52],
        [0.44, -0.42],
        [0.5, 0.02],
      ]),
      tones(index % 2 ? 1.3 : 0.8),
      0.07,
    ),
    sheet(round([0, -0.12], 0.3, 0.26), tones(2), 0),
    sheet(round([0, -0.08], 0.1), '#fffaf0', 0),
  ];
};

export const HEADS: Record<string, Head> = {
  rose,
  'garden-rose': gardenRose,
  'spray-rose': sprayRose,
  peony,
  ranunculus,
  lisianthus,
  carnation,
  dahlia,
  'pompon-dahlia': pomponDahlia,
  chrysanthemum,
  gerbera,
  zinnia,
  cosmos,
  scabiosa,
  sunflower,
  anemone,
  hydrangea,
  lily,
  amaryllis,
  alstroemeria,
  daffodil,
  tulip,
  'parrot-tulip': parrotTulip,
  'king-protea': kingProtea,
  snapdragon,
  delphinium,
  lavender,
  'babys-breath': babysBreath,
  waxflower,
  statice,
  goldenrod,
  thistle,
  hypericum,
  'silver-dollar-eucalyptus': roundLeaf,
  'baby-blue-eucalyptus': stackedLeaf,
  'gunnii-eucalyptus': unevenLeaf,
  'seeded-eucalyptus': seededSprig,
  'willow-eucalyptus': hangingLeaf,
  ruscus: foliage([0, 0.6], [0, -0.75], 0.3),
  salal: foliage([0, 0.62], [0, -0.7], 0.42),
  olive: foliage([0, 0.7], [0, -1], 0.17, [0.2, 1.4]),
  'leatherleaf-fern': fern,
  'noble-fir': firTwig,
  iris,
  'calla-lily': calla,
  cymbidium: orchid,
  stock,
  'sweet-pea': sweetPea,
  hellebore,
  craspedia,
  allium,
  astilbe,
  camellia,
  pine: pineTuft,
  aspidistra: blade,
  'bells-of-ireland': bell,
  // What grows on each branch, facing up.
  'pussy-willow': catkin,
  forsythia: blossom(4, 0.13, '#c98a12'),
  quince: blossom(5, 0.2, '#ffd257'),
  'cherry-blossom': cherry,
  winterberry: berry,
};
