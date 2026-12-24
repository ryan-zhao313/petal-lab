import { catalog } from '../../domain/catalog';
import { parseBouquet } from '../../domain/parseBouquet';
import type { Bouquet } from '../../domain/types';

const keyFor = (slot: string) => `petal-lab:bouquet:${slot}`;

export function loadBouquet(slot: string): Bouquet | null {
  try {
    return parseBouquet(JSON.parse(localStorage.getItem(keyFor(slot)) ?? 'null'), catalog);
  } catch {
    return null;
  }
}

export function saveBouquet(slot: string, bouquet: Bouquet) {
  try {
    localStorage.setItem(keyFor(slot), JSON.stringify(bouquet));
  } catch {
    // Storage can be full or blocked. Playing still works without it.
  }
}
