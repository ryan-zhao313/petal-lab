import { Color, Vector3, type BufferGeometry } from 'three';
import type { StemAsset } from '../../domain/types';
import { barkOf, STEM_GREEN } from '../drawing/Bloom';
import { branchShape, isBranch } from '../drawing/branchShapes';
import { darken, lighten } from '../drawing/mixColor';
import { addBall, addPetal, addRing, addTube, MeshBuilder, onDome, placeAt } from './petals';

/** Adds one head to the mesh. It is one unit wide, sits on 0,0,0 and faces up the y axis. */
type Head = (mesh: MeshBuilder, hex: string, index: number) => void;

const color = (hex: string) => new Color(hex);
const at = (x: number, y: number, z: number) => new Vector3(x, y, z);
const LEAF = '#6d8f52';

const sepals = (mesh: MeshBuilder, length = 0.22) =>
  addRing(mesh, 5, { length, width: 0.1, open: 70, bend: 50, outline: 'pointed', height: -0.02, base: color(STEM_GREEN), tip: color(LEAF) }, 0.3, 3);

/** Rows of petals from the tight middle to the open edge. */
const doubleFlower =
  (rows: readonly (readonly [count: number, length: number, width: number, open: number, bend: number])[], options: { ruffle?: number; cup?: number; heart?: number } = {}): Head =>
  (mesh, hex) => {
    sepals(mesh);
    rows.forEach(([count, length, width, open, bend], row) => {
      const shade = row / Math.max(1, rows.length - 1);
      const fill = lighten(hex, 0.06 + 0.12 * shade);
      addRing(mesh, count, { length, width, open, bend, cup: options.cup ?? 0.3, ruffle: options.ruffle ?? 0, inset: 0.012 * row, height: 0.03 - row * 0.004, base: color(darken(hex, options.heart ?? 0.22)), tip: color(row % 2 ? fill : hex) }, row * 0.9);
    });
  };

const rose = doubleFlower([[3, 0.36, 0.24, 3, 6], [4, 0.38, 0.3, 9, 8], [5, 0.41, 0.36, 18, 18], [5, 0.44, 0.42, 30, 36], [6, 0.47, 0.44, 44, 56]]);
const gardenRose = doubleFlower([[6, 0.24, 0.2, 8, -14], [8, 0.27, 0.22, 20, -10], [9, 0.31, 0.24, 32, -4], [10, 0.36, 0.28, 44, 8], [10, 0.41, 0.32, 56, 14], [9, 0.46, 0.38, 68, 20]]);
const peony = doubleFlower([[7, 0.24, 0.2, 8, -10], [9, 0.29, 0.24, 24, -16], [10, 0.34, 0.27, 38, -20], [10, 0.4, 0.32, 54, -22], [9, 0.46, 0.4, 70, -20]], { ruffle: 0.1 });
const ranunculus = doubleFlower([[5, 0.2, 0.18, 0, -46], [7, 0.26, 0.22, 10, -48], [8, 0.32, 0.27, 24, -50], [9, 0.38, 0.31, 40, -46], [9, 0.44, 0.35, 56, -36], [8, 0.48, 0.38, 72, -26]], { cup: 0.36 });
const carnation = doubleFlower([[6, 0.32, 0.2, 6, 14], [9, 0.35, 0.24, 20, 22], [11, 0.38, 0.26, 36, 30], [12, 0.43, 0.29, 54, 34], [12, 0.47, 0.3, 74, 26]], { ruffle: 0.3, cup: 0.06 });
const lisianthus = doubleFlower([[4, 0.36, 0.28, 8, 10], [5, 0.42, 0.36, 22, 24], [6, 0.48, 0.42, 36, 42]], { ruffle: 0.1, heart: 0.34 });

/** Rows of flat petals round a middle. */
const daisy =
  (rows: readonly (readonly [count: number, length: number, width: number, open: number])[], discHex: string, discRadius: number, seedCount: number, outline: 'pointed' | 'strap' | 'notched' = 'strap', discHeight = 0.5): Head =>
  (mesh, hex) => {
    sepals(mesh, 0.16);
    rows.forEach(([count, length, width, open], row) =>
      addRing(mesh, count, { length, width, open, bend: 8, cup: 0.1, outline, inset: discRadius * 0.55, height: 0.012 * row, base: color(darken(hex, 0.14)), tip: color(row % 2 ? lighten(hex, 0.12) : hex) }, row * 0.21, 4),
    );
    addBall(mesh, at(0, 0, 0), discRadius, color(discHex), discHeight * 0.9);
    onDome(seedCount, discRadius, 1.35, discHeight, (point, outward, share) => addBall(mesh, point, (discRadius * 0.85) / Math.sqrt(seedCount), color(share < 0.35 ? darken(discHex, 0.34) : lighten(discHex, 0.22)), 1.5, outward, 3));
  };

const pompon: Head = (mesh, hex) => {
  addBall(mesh, at(0, 0.36, 0), 0.34, color(darken(hex, 0.3)));
  onDome(130, 0.33, 2.5, 1, (point, outward, share) => {
    const petal = new MeshBuilder();
    addRing(petal, 1, { length: 0.17, width: 0.13, open: 4, cup: 0.5, base: color(darken(hex, 0.25)), tip: color(lighten(hex, 0.2 - share * 0.14)) }, 0, 3);
    mesh.addShape(petal.build(), placeAt(point.add(at(0, 0.36, 0)), outward));
  });
};

const dahlia: Head = (mesh, hex) => {
  sepals(mesh);
  for (let row = 0; row < 7; row++) {
    addRing(mesh, 7 + row * 2, { length: 0.16 + row * 0.055, width: 0.12 + row * 0.008, open: 8 + row * 12.5, bend: 12, cup: 0.32, outline: 'pointed', height: 0.1 - row * 0.012, base: color(darken(hex, 0.25)), tip: color(lighten(hex, 0.05 + (6 - row) * 0.03)) }, row * 0.33, 4);
  }
};

const sixPetals =
  (length: number, width: number, open: number, bend: number): Head =>
  (mesh, hex) => {
    for (const row of [0, 1]) {
      addRing(mesh, 3, { length, width: width * (row ? 1 : 0.84), open, bend, cup: 0.12, outline: 'pointed', height: row * 0.012, base: color(lighten(hex, 0.45)), tip: color(row ? hex : darken(hex, 0.1)) }, row * (Math.PI / 3), 7);
    }
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2 + 0.4;
      const tip = at(Math.sin(angle) * 0.13, 0.34, Math.cos(angle) * 0.13);
      addTube(mesh, [at(0, 0.03, 0), at(tip.x * 0.4, 0.2, tip.z * 0.4), tip], 0.007, color('#e9e4b5'));
      addBall(mesh, tip, 0.018, color('#8a4a26'), 1.9, at(tip.z, 0.2, -tip.x), 4);
    }
  };

/** Upright petals that make a closed cup. */
const tulip =
  (ruffle: number, open: number, streak?: string): Head =>
  (mesh, hex) => {
    for (const row of [1, 0]) {
      addRing(mesh, 3, { length: streak ? 0.72 : 1, width: 0.7, open: open + row * 5, bend: -open * 1.35, cup: 0.34, ruffle, inset: 0.02, base: color(streak ?? lighten(hex, 0.3)), tip: color(row ? darken(hex, 0.08) : lighten(hex, 0.08)) }, row * (Math.PI / 3), 8);
    }
    addBall(mesh, at(0, 0.12, 0), 0.05, color('#dfe3a0'), 2.6);
  };

const floret = (mesh: MeshBuilder, hex: string, count: number, size: number, eye: string, matrix: ReturnType<typeof placeAt>) => {
  const small = new MeshBuilder();
  addRing(small, count, { length: size, width: size * 0.95, open: 74, bend: 6, cup: 0.08, base: color(darken(hex, 0.12)), tip: color(hex) }, 0, 3);
  addBall(small, at(0, size * 0.1, 0), size * 0.18, color(eye), 1, undefined, 3);
  mesh.addShape(small.build(), matrix);
};

const hydrangea: Head = (mesh, hex) => {
  addBall(mesh, at(0, 0.3, 0), 0.33, color(darken(hex, 0.3)), 0.84, undefined, 10);
  onDome(74, 0.4, 2.05, 0.84, (point, outward, share) =>
    floret(mesh, [hex, lighten(hex, 0.18), lighten(hex, 0.32), darken(hex, 0.06)][Math.floor(share * 74) % 4]!, 4, 0.085, lighten(hex, 0.55), placeAt(point.add(at(0, 0.3, 0)), outward)),
  );
};

const anemone: Head = (mesh, hex) => {
  for (const row of [0, 1]) {
    addRing(mesh, 5, { length: 0.5, width: 0.4, open: 70 - row * 8, bend: -14, cup: 0.14, base: color(lighten(hex, 0.6)), tip: color(row ? hex : darken(hex, 0.1)) }, row * 0.63, 6);
  }
  addBall(mesh, at(0, 0.05, 0), 0.085, color('#22242e'), 0.8, undefined, 8);
  for (let i = 0; i < 26; i++) {
    const angle = i * 2.4;
    const reach = 0.13 + (i % 3) * 0.02;
    addBall(mesh, at(Math.sin(angle) * reach, 0.08, Math.cos(angle) * reach), 0.013, color('#22242e'), 1.4, undefined, 3);
  }
};

const daffodil: Head = (mesh, hex) => {
  addRing(mesh, 6, { length: 0.5, width: 0.3, open: 82, bend: 6, cup: 0.1, outline: 'pointed', base: color(hex), tip: color(lighten(hex, 0.25)) }, 0, 6);
  addRing(mesh, 9, { length: 0.3, width: 0.17, open: 10, bend: 26, ruffle: 0.16, inset: 0.1, base: color('#e98f2f'), tip: color('#f2a93f') }, 0.2, 5);
  addBall(mesh, at(0, 0.1, 0), 0.035, color('#f7dc7a'), 3);
};

const scabiosa: Head = (mesh, hex) => {
  sepals(mesh, 0.18);
  addRing(mesh, 10, { length: 0.34, width: 0.27, open: 78, bend: 4, ruffle: 0.24, inset: 0.16, base: color(darken(hex, 0.05)), tip: color(hex) }, 0, 6);
  addRing(mesh, 9, { length: 0.22, width: 0.18, open: 58, ruffle: 0.24, inset: 0.13, base: color(hex), tip: color(lighten(hex, 0.25)) }, 0.35, 5);
  addBall(mesh, at(0, 0.02, 0), 0.17, color(lighten(hex, 0.12)), 0.7);
  onDome(60, 0.17, 1.4, 0.8, (point, outward) => {
    addTube(mesh, [point, point.clone().addScaledVector(outward, 0.07)], 0.005, color(lighten(hex, 0.5)));
    addBall(mesh, point.clone().addScaledVector(outward, 0.075), 0.013, color('#fbf8ef'), 1, undefined, 3);
  });
};

const protea: Head = (mesh, hex) => {
  for (let row = 0; row < 4; row++) {
    addRing(mesh, 13, { length: 0.52 - row * 0.035, width: 0.13, open: 62 - row * 13, bend: -6, cup: 0.24, outline: 'pointed', inset: 0.07, height: row * 0.025, base: color(lighten(hex, 0.4)), tip: color(row % 2 ? lighten(hex, 0.16) : hex) }, row * 0.24, 5);
  }
  addBall(mesh, at(0, 0.1, 0), 0.17, color('#ecd7d0'), 1.25, undefined, 10);
  onDome(120, 0.17, 1.5, 1.3, (point, outward) => addTube(mesh, [point.clone().add(at(0, 0.1, 0)), point.clone().add(at(outward.x * 0.02, 0.18, outward.z * 0.02))], 0.007, color('#fbf1ec'), 0.4));
};

/** Many small balls on fine side stalks. */
const berries =
  (count: number, radius: number, stretch: number, pick: (hex: string, i: number) => string): Head =>
  (mesh, hex) => {
    for (let i = 0; i < count; i++) {
      const angle = i * 2.4;
      const reach = 0.42 * Math.sqrt((i + 0.4) / count);
      const tip = at(Math.sin(angle) * reach, 0.42 - reach * 0.4 + (i % 2) * 0.08, Math.cos(angle) * reach);
      addTube(mesh, [at(0, -0.4, 0), at(tip.x * 0.5, 0, tip.z * 0.5), tip], 0.013, color(STEM_GREEN));
      addBall(mesh, tip.add(at(0, radius * 0.6, 0)), radius, color(pick(hex, i)), stretch, undefined, 5);
    }
  };

const waxflower: Head = (mesh, hex) => floret(mesh, hex, 5, 0.48, darken(hex, 0.4), placeAt(at(0, 0, 0), at(0, 1, 0)));
const delphinium: Head = (mesh, hex, index) => floret(mesh, index % 2 ? hex : lighten(hex, 0.14), 5, 0.52, '#fbf8ef', placeAt(at(0, 0, 0), at(0, 1, 0)));

const snapdragon: Head = (mesh, hex, index) => {
  const fill = index < 2 ? '#a9bf6b' : hex;
  addBall(mesh, at(0, 0.18, 0), 0.24, color(darken(fill, 0.06)), 1.3);
  addRing(mesh, 2, { length: 0.42, width: 0.5, open: 34, bend: 60, cup: -0.1, ruffle: 0.08, height: 0.22, base: color(fill), tip: color(lighten(fill, 0.24)) }, 0, 4);
  addRing(mesh, 3, { length: 0.34, width: 0.36, open: 60, bend: 50, height: 0.16, base: color(lighten(fill, 0.3)), tip: color(fill) }, Math.PI / 2, 4);
};

const lavender: Head = (mesh, hex, index) => addBall(mesh, at(0, 0.2, 0), 0.32, color([lighten(hex, 0.2), hex, darken(hex, 0.14)][index % 3]!), 1.6);

const statice: Head = (mesh, hex) => {
  for (let i = 0; i < 11; i++) {
    const angle = i * 2.4;
    const reach = 0.4 * Math.sqrt((i + 0.3) / 11);
    addTube(mesh, [at(0, -0.4, 0), at(Math.sin(angle) * reach, 0.05, Math.cos(angle) * reach)], 0.014, color(STEM_GREEN));
    const petals = new MeshBuilder();
    addRing(petals, 4, { length: 0.24, width: 0.2, open: 24, bend: 26, ruffle: 0.14, base: color(darken(hex, 0.12)), tip: color(i % 2 ? hex : lighten(hex, 0.2)) }, angle, 3);
    addBall(petals, at(0, 0.18, 0), 0.03, color('#fbf8ef'), 1, undefined, 3);
    mesh.addShape(petals.build(), placeAt(at(Math.sin(angle) * reach, 0.05, Math.cos(angle) * reach), at(Math.sin(angle) * 0.3, 1, Math.cos(angle) * 0.3)));
  }
};

const seaHolly: Head = (mesh, hex) => {
  addRing(mesh, 11, { length: 0.5, width: 0.1, open: 72, bend: -12, outline: 'pointed', base: color(hex), tip: color(darken(hex, 0.14)) }, 0, 3);
  addRing(mesh, 11, { length: 0.4, width: 0.08, open: 52, outline: 'pointed', base: color(hex), tip: color(lighten(hex, 0.3)) }, 0.3, 3);
  addBall(mesh, at(0, 0.18, 0), 0.17, color(darken(hex, 0.1)), 1.4);
  onDome(44, 0.17, 1.9, 1.4, (point, outward) => addBall(mesh, point.add(at(0, 0.18, 0)), 0.026, color(lighten(hex, 0.34)), 1.6, outward, 3));
};

const HEADS: Record<string, Head> = {
  rose, 'spray-rose': rose, 'garden-rose': gardenRose, peony, ranunculus, carnation, lisianthus, dahlia, hydrangea, anemone, daffodil, scabiosa, waxflower, delphinium, snapdragon, lavender, statice,
  'pompon-dahlia': pompon,
  'king-protea': protea,
  thistle: seaHolly,
  sunflower: daisy([[17, 0.4, 0.13, 84], [17, 0.38, 0.12, 74]], '#6b4226', 0.21, 110, 'pointed', 0.42),
  gerbera: daisy([[26, 0.44, 0.08, 86], [26, 0.41, 0.075, 78], [18, 0.2, 0.045, 62]], '#e9b94e', 0.11, 40),
  chrysanthemum: daisy([[20, 0.4, 0.11, 84], [18, 0.36, 0.1, 70], [12, 0.24, 0.08, 50]], '#c9cf62', 0.12, 24),
  zinnia: daisy([[16, 0.42, 0.16, 88], [15, 0.36, 0.15, 74], [13, 0.29, 0.14, 60], [10, 0.22, 0.12, 44], [7, 0.15, 0.09, 28]], '#c9913a', 0.09, 18),
  cosmos: daisy([[8, 0.45, 0.32, 80]], '#eab83f', 0.09, 26, 'notched', 0.8),
  lily: sixPetals(0.62, 0.25, 34, 74),
  amaryllis: sixPetals(0.6, 0.38, 34, 56),
  alstroemeria: sixPetals(0.58, 0.28, 30, 56),
  tulip: tulip(0, 26),
  'parrot-tulip': tulip(0.16, 40, '#9fb565'),
  'babys-breath': berries(9, 0.1, 0.9, (hex, i) => (i % 3 ? hex : darken(hex, 0.05))),
  goldenrod: berries(24, 0.075, 1.3, (hex, i) => (i % 3 ? hex : lighten(hex, 0.25))),
  hypericum: berries(5, 0.15, 1.3, (hex, i) => (i % 2 ? hex : lighten(hex, 0.1))),
};

/** A single leaf. Leaves are one unit long and grow up the y axis. */
const leaf =
  (width: number, outline: 'pointed' | 'round', length: number): Head =>
  (mesh, hex, index) =>
    addPetal(mesh, { length, width, open: 4, bend: 30, cup: 0.16, outline, base: color(darken(hex, 0.1)), tip: color(index % 2 ? hex : lighten(hex, 0.14)) }, 0, 8);

const firTwig: Head = (mesh, hex, index) => {
  addTube(mesh, [at(0, -0.1, 0), at(0, 1.05, 0)], 0.03, color('#7a5b45'), 0.4);
  for (let i = 0; i < 54; i++) {
    const height = 0.02 + i * 0.019;
    const angle = i * 2.4;
    const from = at(0, height, 0);
    addTube(mesh, [from, from.clone().add(at(Math.sin(angle) * 0.24, 0.17, Math.cos(angle) * 0.24))], 0.02, color((i + index) % 3 ? hex : lighten(hex, 0.2)), 0.35);
  }
};

const fernFrond: Head = (mesh, hex) => {
  addTube(mesh, [at(0, -1.6, 0), at(0, -0.6, 0), at(0, 0.45, 0)], 0.022, color(darken(hex, 0.15)), 0.4);
  for (let i = 0; i < 15; i++) {
    for (const side of [-1, 1]) {
      const twig = new MeshBuilder();
      addPetal(twig, { length: 0.1 + 0.045 * i, width: 0.12, open: 62, bend: 16, cup: 0.1, outline: 'pointed', base: color(darken(hex, 0.08)), tip: color(i % 2 ? hex : lighten(hex, 0.14)) }, (side * Math.PI) / 2, 3);
      mesh.addShape(twig.build(), placeAt(at(0, 0.38 - i * 0.12, 0), at(0, 1, 0)));
    }
  }
};


const seededSprig: Head = (mesh, hex, index) => {
  if (index % 3 !== 1) return leaf(0.42, 'pointed', 1.5)(mesh, hex, index);
  for (let i = 0; i < 6; i++) {
    const tip = at(Math.sin(i * 2.4) * 0.28, 0.45 + (i % 3) * 0.2, Math.cos(i * 2.4) * 0.28);
    addTube(mesh, [at(0, 0, 0), tip], 0.025, color(STEM_GREEN));
    addBall(mesh, tip, 0.13, color('#a9b878'), 1.3, tip, 5);
  }
};

const LEAVES: Record<string, Head> = {
  'silver-dollar-eucalyptus': leaf(0.95, 'round', 0.95),
  ruscus: leaf(0.48, 'pointed', 1.35),
  salal: leaf(0.66, 'pointed', 1.35),
  olive: leaf(0.3, 'pointed', 1.7),
  'noble-fir': firTwig,
  'baby-blue-eucalyptus': leaf(1, 'round', 0.85),
  'gunnii-eucalyptus': leaf(0.62, 'pointed', 1.05),
  'willow-eucalyptus': leaf(0.24, 'pointed', 1.9),
  'seeded-eucalyptus': seededSprig,
};

/** How leaves sit on the stem: `gap` between pairs in leaf widths, and `rise`, where 1 points up and -1 hangs. */
const LEAF_HABITS: Record<string, { gap: number; rise: number }> = {
  'baby-blue-eucalyptus': { gap: 0.62, rise: 0.35 },
  'gunnii-eucalyptus': { gap: 0.62, rise: 0.6 },
  'willow-eucalyptus': { gap: 0.9, rise: -0.75 },
};

const BUDS: Record<string, Head> = {
  'pussy-willow': (mesh, hex) => {
    addBall(mesh, at(0, 0.3, 0), 0.27, color(lighten(hex, 0.2)), 1.8);
    addBall(mesh, at(0, -0.06, 0), 0.23, color('#6d4a3a'), 0.7);
  },
  forsythia: (mesh, hex) => addRing(mesh, 4, { length: 0.56, width: 0.3, open: 58, bend: 26, outline: 'pointed', base: color(darken(hex, 0.12)), tip: color(hex) }, 0, 3),
  quince: (mesh, hex) => floret(mesh, hex, 5, 0.5, '#f3d778', placeAt(at(0, 0, 0), at(0, 1, 0))),
  'cherry-blossom': (mesh, hex) => floret(mesh, lighten(hex, 0.2), 5, 0.5, darken(hex, 0.28), placeAt(at(0, 0, 0), at(0, 1, 0))),
  winterberry: (mesh, hex) => addBall(mesh, at(0, 0, 0), 0.46, color(hex)),
};

const SPIKES = ['snapdragon', 'delphinium', 'lavender'];

/** Everything above the cut for one stem, in cm. The tip sits on 0,0,0 and the stalk runs down the y axis. */
export function buildStemTop(stem: StemAsset): BufferGeometry {
  const mesh = new MeshBuilder();
  const { id, colorHex, headDiameterCm: size, headCount } = stem;
  const up = at(0, 1, 0);

  const put = (head: Head, index: number, position: Vector3, facing: Vector3, scale = size) => {
    const part = new MeshBuilder();
    head(part, colorHex, index);
    mesh.addShape(part.build(), placeAt(position, facing, scale));
  };

  if (isBranch(id)) {
    const { twigs, buds } = branchShape(id);
    for (const twig of twigs) addTube(mesh, twig.map((point) => at(...point)), 0.17, color(barkOf(id)), 0.4);
    buds.forEach(({ at: point, facing }, index) => put(BUDS[id]!, index, at(...point), at(...facing)));
  } else if (id === 'leatherleaf-fern') {
    put(fernFrond, 0, at(0, 0, 0), up);
  } else if (LEAVES[id]) {
    const leafHead = LEAVES[id];
    const { gap, rise } = LEAF_HABITS[id] ?? { gap: 1.05, rise: 0.75 };
    put(leafHead, 0, at(0, 0, 0), up);
    for (let index = 1; index < headCount; index++) {
      const row = Math.ceil(index / 2);
      const angle = row * 1.1 + (index % 2) * Math.PI;
      const outward = at(Math.sin(angle), rise, Math.cos(angle));
      put(leafHead, index, at(0, -row * size * gap, 0), outward);
    }
  } else if (SPIKES.includes(id)) {
    for (let index = 0; index < headCount * 2; index++) {
      const angle = index * 2.4;
      const outward = index === 0 ? up : at(Math.sin(angle), 0.55, Math.cos(angle));
      const fullness = Math.min(1, 0.55 + index * 0.07);
      put(HEADS[id]!, index, at(Math.sin(angle) * size * 0.12, -index * size * 0.27, Math.cos(angle) * size * 0.12), outward, size * fullness);
    }
  } else {
    const spacing = Math.max(size, 2.6);
    for (let index = 0; index < headCount; index++) {
      const angle = index * 2.4;
      const row = Math.ceil(index / 2);
      const reach = index === 0 ? 0 : spacing * (row % 2 ? 0.8 : 0.6);
      const position = at(Math.sin(angle) * reach, -row * spacing * 0.5, Math.cos(angle) * reach);
      if (index > 0) addTube(mesh, [at(0, position.y - Math.min(spacing * 1.4, 6), 0), at(position.x * 0.6, position.y - spacing * 0.4, position.z * 0.6), position], 0.12, color(STEM_GREEN));
      put(HEADS[id]!, index, position, at(position.x, spacing * 1.1, position.z));
    }
  }
  return mesh.build();
}

export const has3dDrawing = (id: string) => id in HEADS || isBranch(id) || id in LEAVES || id === 'leatherleaf-fern';
