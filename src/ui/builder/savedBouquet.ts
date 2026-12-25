import { catalog } from '../../domain/catalog';
import { parseBouquet } from '../../domain/parseBouquet';
import type { Bouquet } from '../../domain/types';
import { readVisit, writeVisit } from '../visit';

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

/** For a bouquet opened from a link: Back and a reload find the changes, and the link itself still opens as it was sent. */
export const loadVisitBouquet = () => parseBouquet(readVisit('bouquet'), catalog);
export const saveVisitBouquet = (bouquet: Bouquet) => writeVisit('bouquet', bouquet);
