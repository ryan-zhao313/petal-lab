import { useSyncExternalStore } from 'react';

const KEY = 'petal-lab:finished';
const listeners = new Set<() => void>();
let cachedText: string | null = null;
let cached: ReadonlySet<string> = new Set();

function read(): ReadonlySet<string> {
  let text: string | null = null;
  try {
    text = localStorage.getItem(KEY);
  } catch {
    // Storage is blocked, so nothing is remembered.
  }
  if (text !== cachedText) {
    cachedText = text;
    cached = new Set((text ?? '').split(',').filter(Boolean));
  }
  return cached;
}

export function markFinished(id: string) {
  if (read().has(id)) return;
  try {
    localStorage.setItem(KEY, [...read(), id].join(','));
  } catch {
    return;
  }
  listeners.forEach((notify) => notify());
}

/** Ids of the lessons and challenges this player has passed. */
export function useFinished(): ReadonlySet<string> {
  return useSyncExternalStore((notify) => {
    listeners.add(notify);
    return () => listeners.delete(notify);
  }, read);
}
