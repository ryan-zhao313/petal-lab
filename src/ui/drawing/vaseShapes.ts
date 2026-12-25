import type { VasePreset } from '../../domain/types';

interface VaseShape {
  /** Null means clear glass. */
  hex: string | null;
  /** Half-width as a share of the rim's, and depth as a share of the height, from the rim down. */
  points: readonly (readonly [width: number, depth: number])[];
}

const SHAPES: Record<string, VaseShape> = {
  'bud-vase': {
    hex: '#7b5bb5',
    points: [
      [1, 0],
      [0.85, 0.2],
      [1.5, 0.42],
      [2.6, 0.68],
      [2.5, 0.88],
      [1.5, 1],
    ],
  },
  'jam-jar': {
    hex: null,
    points: [
      [1, 0],
      [1, 0.12],
      [1.08, 0.24],
      [1.08, 0.94],
      [0.98, 1],
    ],
  },
  'classic-cylinder': {
    hex: null,
    points: [
      [1, 0],
      [1, 0.96],
      [0.94, 1],
    ],
  },
  'low-bowl': {
    hex: '#5fb39a',
    points: [
      [1, 0],
      [0.97, 0.32],
      [0.82, 0.68],
      [0.42, 1],
    ],
  },
  'tall-cylinder': {
    hex: null,
    points: [
      [1, 0],
      [1, 0.97],
      [0.94, 1],
    ],
  },
  trumpet: {
    hex: null,
    points: [
      [1, 0],
      [0.74, 0.25],
      [0.55, 0.6],
      [0.52, 0.88],
      [0.62, 1],
    ],
  },
  fishbowl: {
    hex: null,
    points: [
      [1, 0],
      [1.12, 0.08],
      [1.62, 0.36],
      [1.72, 0.6],
      [1.45, 0.86],
      [0.9, 1],
    ],
  },
  pitcher: {
    hex: '#8fc3d6',
    points: [
      [1, 0],
      [0.84, 0.18],
      [1.02, 0.5],
      [1.12, 0.78],
      [0.96, 1],
    ],
  },
  compote: {
    hex: '#f08a7c',
    points: [
      [1, 0],
      [0.94, 0.24],
      [0.62, 0.48],
      [0.2, 0.6],
      [0.2, 0.84],
      [0.56, 1],
    ],
  },
  mug: {
    hex: '#f2b632',
    points: [
      [1, 0],
      [1, 0.9],
      [0.92, 1],
    ],
  },
  'terracotta-pot': {
    hex: '#d9703f',
    points: [
      [1, 0],
      [1, 0.2],
      [0.9, 0.21],
      [0.66, 1],
    ],
  },
  'moon-jar': {
    hex: '#e6dcc6',
    points: [
      [1, 0],
      [1.02, 0.05],
      [1.55, 0.13],
      [2.05, 0.27],
      [2.32, 0.42],
      [2.38, 0.53],
      [2.3, 0.65],
      [2, 0.8],
      [1.5, 0.93],
      [1.1, 1],
    ],
  },
  bottle: {
    hex: '#2f8068',
    points: [
      [1, 0],
      [0.8, 0.08],
      [0.8, 0.34],
      [2.1, 0.54],
      [2.5, 0.72],
      [2.3, 1],
    ],
  },
  'ginger-jar': {
    hex: '#dfeaf5',
    points: [
      [1, 0],
      [0.98, 0.09],
      [1.4, 0.16],
      [1.72, 0.25],
      [1.84, 0.35],
      [1.8, 0.46],
      [1.5, 0.68],
      [1.2, 0.88],
      [1.15, 1],
    ],
  },
  cube: {
    hex: null,
    points: [
      [1, 0],
      [1, 1],
    ],
  },
  urn: {
    hex: '#a8a5b5',
    points: [
      [1, 0],
      [0.86, 0.08],
      [0.8, 0.3],
      [0.62, 0.56],
      [0.2, 0.7],
      [0.2, 0.84],
      [0.56, 0.92],
      [0.56, 1],
    ],
  },
  basket: {
    hex: '#d09a52',
    points: [
      [1, 0],
      [0.94, 0.4],
      [0.76, 1],
    ],
  },
  'shallow-basin': {
    hex: null,
    points: [
      [1, 0],
      [0.98, 0.6],
      [0.9, 1],
    ],
  },
};

const SAMPLES_PER_SPAN = 8;

export const vaseHex = ({ id }: VasePreset) => SHAPES[id]?.hex ?? null;

/** The outline of one side as `[half-width, depth]` in cm, smooth enough to draw or spin into a solid. */
export function vaseProfile({ id, rimDiameterCm, heightCm }: VasePreset): [number, number][] {
  const points = SHAPES[id]!.points;
  const at = (i: number) => points[Math.max(0, Math.min(points.length - 1, i))]!;
  const profile: [number, number][] = [];
  for (let i = 0; i < points.length - 1; i++) {
    for (let step = 0; step < SAMPLES_PER_SPAN; step++) {
      const t = step / SAMPLES_PER_SPAN;
      const blend = (axis: 0 | 1) => {
        const [before, from, to, after] = [at(i - 1)[axis], at(i)[axis], at(i + 1)[axis], at(i + 2)[axis]];
        const low = Math.min(from, to);
        const high = Math.max(from, to);
        const value = 0.5 * (2 * from + (to - before) * t + (2 * before - 5 * from + 4 * to - after) * t * t + (3 * from - before - 3 * to + after) * t ** 3);
        // Keeps straight walls straight, because the curve may overshoot next to a corner.
        return Math.max(low, Math.min(high, value));
      };
      profile.push([(blend(0) * rimDiameterCm) / 2, blend(1) * heightCm]);
    }
  }
  const [width, depth] = points.at(-1)!;
  return [...profile, [(width * rimDiameterCm) / 2, depth * heightCm]];
}

/** How far stem ends can spread at the bottom of the vase. */
export function footRadiusCm(vase: VasePreset): number {
  const profile = vaseProfile(vase);
  if (vaseHex(vase) === null) return profile.at(-1)![0] - 0.5;
  // Stems cross inside the vase, so they must also stay behind the narrowest part, such as the waist of an urn.
  return Math.min(vase.rimDiameterCm * 0.18, Math.min(...profile.map(([width]) => width)) / 2);
}
