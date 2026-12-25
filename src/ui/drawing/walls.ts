import { catalog } from '../../domain/catalog';
import { findRibbon } from '../../domain/finish';
import { resolveStem } from '../../domain/geometry';
import type { Bouquet } from '../../domain/types';
import { paperColor } from './mixColor';
import { vaseHex } from './vaseShapes';

/** Paper that dark text can sit on: buttercup, sky, blush, lilac and coral. */
export const PAPERS = ['#f6cf5e', '#9cc9de', '#f6bdb0', '#cdbaea', '#f59f7c'] as const;

/** Below this distance a bloom starts to sink into the wall. */
const CLEAR_DISTANCE = 0.13;

/** OKLab, where equal distances look equally different. */
function toLab(hex: string): [number, number, number] {
  const [r, g, b] = [1, 3, 5].map((at) => (parseInt(hex.slice(at, at + 2), 16) / 255) ** 2.2) as [number, number, number];
  const l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0515 * b);
  const m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b);
  const s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b);
  return [0.2105 * l + 0.7936 * m - 0.0041 * s, 1.978 * l - 2.4286 * m + 0.4506 * s, 0.026 * l + 0.7828 * m - 0.8087 * s];
}

/** How far the wall is from the closest bloom color. */
const distance = (wall: string, hexes: readonly string[]) => {
  const [l, a, b] = toLab(wall);
  return Math.min(1, ...hexes.map(toLab).map(([l2, a2, b2]) => Math.hypot(l - l2, a - a2, b - b2)));
};

/** Null for glass. */
const colorOfVase = (vaseId: string) => vaseHex(catalog.vases.find(({ id }) => id === vaseId)!);

/** The colors that must stay clear of the wall: every bloom, and the vase or bow. */
const bloomHexes = ({ stems, vaseId, ribbonId }: Bouquet) => [
  ...(vaseId === null ? [findRibbon(ribbonId).hex] : [colorOfVase(vaseId)].filter((hex) => hex !== null)),
  ...stems.flatMap((placed) => {
    const stem = resolveStem(placed, catalog.stems);
    return stem && stem.role !== 'greenery' ? [paperColor(stem.colorHex)] : [];
  }),
];

/** The wall that shows these colors best. */
export const wallFor = (hexes: readonly string[]): string => PAPERS.toSorted((a, b) => distance(b, hexes) - distance(a, hexes))[0]!;

export const wallForBouquet = (bouquet: Bouquet) => wallFor(bloomHexes(bouquet));

/** A row of walls: each set of bouquets stays clear of its own, and neighbors differ. */
export function wallsFor(sets: readonly (readonly Bouquet[])[]): string[] {
  const walls: string[] = [];
  for (const bouquets of sets) {
    const hexes = bouquets.flatMap(bloomHexes);
    const lastUse = (wall: string) => walls.lastIndexOf(wall);
    const clear = PAPERS.filter((wall) => distance(wall, hexes) > CLEAR_DISTANCE);
    const clearest = PAPERS.toSorted((a, b) => distance(b, hexes) - distance(a, hexes)).slice(0, 2);
    walls.push((clear.length > 1 ? clear : clearest).toSorted((a, b) => lastUse(a) - lastUse(b))[0]!);
  }
  return walls;
}

/** Fills hill after hill, each with the next bouquets that stand out against the paper behind it. */
export function plantHills<T extends { bouquet: Bouquet }>(designs: readonly T[], perHill: number): { behind: string; planted: T[] }[] {
  const hills: { behind: string; planted: T[] }[] = [];
  let left = [...designs];
  while (left.length > 0) {
    const behind = PAPERS[(hills.length + 1) % PAPERS.length]!;
    const clearOf = ({ bouquet }: T) => distance(behind, bloomHexes(bouquet));
    const clear = left.filter((design) => clearOf(design) > CLEAR_DISTANCE);
    const rest = left.filter((design) => !clear.includes(design)).toSorted((a, b) => clearOf(b) - clearOf(a));
    const planted = [...clear, ...rest].slice(0, perHill);
    hills.push({ behind, planted });
    left = left.filter((design) => !planted.includes(design));
  }
  return hills;
}
