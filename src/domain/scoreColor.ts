import { visualMass, type PlacedHead } from './geometry';
import { RULES } from './rules';

/** Below this, a color reads as white, cream or gray. */
export const NEUTRAL_CHROMA = RULES.color.neutralChroma;

/** `centres` are hues relative to a base hue. `reach` is how far from a centre a hue still fits perfectly. */
export const HARMONIES = [
  { name: 'monochrome', centres: [0], reach: RULES.color.tightReach },
  { name: 'analogous', centres: [0], reach: RULES.color.analogousReach },
  { name: 'complementary', centres: [0, 180], reach: RULES.color.tightReach },
  { name: 'triadic', centres: [0, 120, 240], reach: RULES.color.tightReach },
] as const;

export type Harmony = (typeof HARMONIES)[number]['name'] | 'neutral';

export function hexToOklch(hex: string) {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];

  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);

  const lightness = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bAxis = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return {
    lightness,
    chroma: Math.hypot(a, bAxis),
    hue: ((Math.atan2(bAxis, a) * 180) / Math.PI + 360) % 360,
  };
}

/** How many degrees a hue falls outside a color plan. 0 means it fits. */
export const missBy = (hue: number, base: number, { centres, reach }: { centres: readonly number[]; reach: number }) =>
  Math.max(0, Math.min(...centres.map((centre) => hueDistance(hue, base + centre))) - reach);

function hueDistance(a: number, b: number): number {
  const difference = Math.abs(a - b) % 360;
  return Math.min(difference, 360 - difference);
}

export function scoreColor(heads: readonly PlacedHead[]): {
  score: number;
  harmony: Harmony | null;
  outlier: string | null;
} {
  if (heads.length === 0) return { score: 0, harmony: null, outlier: null };

  // Ten equal roses are weighed once. This runs on every move of a drag.
  const kinds = new Map<string, { name: string; mass: number; count: number; hue: number; chroma: number }>();
  for (const { stem } of heads) {
    if (stem.role === 'greenery') continue;
    const key = `${stem.id} ${stem.colorHex}`;
    const kind = kinds.get(key);
    if (kind) kind.count++;
    else kinds.set(key, { name: stem.name, mass: visualMass(stem), count: 1, ...hexToOklch(stem.colorHex) });
  }
  const blooms = [...kinds.values()].filter(({ chroma }) => chroma >= NEUTRAL_CHROMA);
  if (blooms.length === 0) return { score: 1, harmony: 'neutral', outlier: null };

  const totalMass = blooms.reduce((sum, { mass, count }) => sum + mass * count, 0);
  let best: { error: number; harmony: Harmony; outlier: string | null } | null = null;

  for (const plan of HARMONIES) {
    for (let base = 0; base < 360; base++) {
      let error = 0;
      let worst = { cost: 0, name: null as string | null };
      for (const bloom of blooms) {
        const cost = missBy(bloom.hue, base, plan) * bloom.mass;
        error += (cost * bloom.count) / totalMass;
        if (cost > worst.cost) worst = { cost, name: bloom.name };
      }
      if (!best || error < best.error - 1e-9) best = { error, harmony: plan.name, outlier: worst.name };
    }
  }

  return {
    score: Math.max(0, 1 - best!.error / RULES.color.zeroAtDegrees),
    harmony: best!.harmony,
    outlier: best!.outlier,
  };
}
