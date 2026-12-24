import { useSyncExternalStore } from 'react';

/** A set of ids kept in local storage, shared by every component that uses it. */
function createSavedIds(key: string) {
  const listeners = new Set<() => void>();
  let cachedText: string | null = null;
  let cached: ReadonlySet<string> = new Set();

  function read(): ReadonlySet<string> {
    let text: string | null = null;
    try {
      text = localStorage.getItem(key);
    } catch {
      // Storage is blocked, so nothing is remembered.
    }
    if (text !== cachedText) {
      cachedText = text;
      cached = new Set((text ?? '').split(',').filter(Boolean));
    }
    return cached;
  }

  function subscribe(notify: () => void) {
    listeners.add(notify);
    return () => listeners.delete(notify);
  }

  return {
    add(id: string) {
      if (read().has(id)) return;
      try {
        localStorage.setItem(key, [...read(), id].join(','));
      } catch {
        return;
      }
      listeners.forEach((notify) => notify());
    },
    useIds: () => useSyncExternalStore(subscribe, read),
  };
}

const finished = createSavedIds('petal-lab:finished');
const surprises = createSavedIds('petal-lab:surprises');

/** Lessons and challenges this player has passed. */
export const useFinished = finished.useIds;
export const markFinished = finished.add;

/** Surprise bunches this player has finished. Kept apart, because there is no end to them. */
export const useSurprisesMade = surprises.useIds;
export const addSurpriseMade = surprises.add;
