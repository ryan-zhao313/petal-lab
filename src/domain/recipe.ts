import { catalog } from './catalog';
import type { Bouquet } from './types';

export interface CutListItem {
  name: string;
  cuts: { lengthCm: number; count: number }[];
}

/** How long to cut each stem, to the nearest centimetre, in the order the flowers were first added. */
export function cutListOf({ stems }: Bouquet): CutListItem[] {
  const lengthsByName = new Map<string, Map<number, number>>();
  for (const { stemId, cutLengthCm } of stems) {
    const name = catalog.stems.find(({ id }) => id === stemId)?.name;
    if (!name) continue;
    const lengths = lengthsByName.get(name) ?? new Map<number, number>();
    const lengthCm = Math.round(cutLengthCm);
    lengths.set(lengthCm, (lengths.get(lengthCm) ?? 0) + 1);
    lengthsByName.set(name, lengths);
  }
  return [...lengthsByName].map(([name, lengths]) => ({
    name,
    cuts: [...lengths].map(([lengthCm, count]) => ({ lengthCm, count })).sort((a, b) => b.lengthCm - a.lengthCm),
  }));
}

/** What to buy to make this bouquet. */
export function recipeOf(bouquet: Bouquet): { name: string; count: number }[] {
  return cutListOf(bouquet).map(({ name, cuts }) => ({ name, count: cuts.reduce((sum, { count }) => sum + count, 0) }));
}
