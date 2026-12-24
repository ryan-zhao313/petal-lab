import { catalog } from './catalog';
import type { Bouquet } from './types';

/** What to buy to make this bouquet, in the order the stems were first added. */
export function recipeOf({ stems }: Bouquet): { name: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const { stemId } of stems) {
    const name = catalog.stems.find(({ id }) => id === stemId)?.name;
    if (name) counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return [...counts].map(([name, count]) => ({ name, count }));
}
