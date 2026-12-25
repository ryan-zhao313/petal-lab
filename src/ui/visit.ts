import { useCallback, useState } from 'react';

/**
 * Names this visit to a page. The browser keeps the name with its history, so Back, Forward and a reload find it again,
 * while a link to the same page starts a new visit.
 */
function visitId(): string {
  const state: unknown = window.history.state;
  if (typeof state === 'object' && state !== null && 'visit' in state && typeof state.visit === 'string') return state.visit;
  const visit = Date.now().toString(36) + Math.random().toString(36).slice(2);
  window.history.replaceState({ visit }, '');
  return visit;
}

const keyFor = (name: string) => `petal-lab:visit:${visitId()}:${name}`;

/** What was kept under this name on this visit, or undefined. Check it before use, because an update can change what is allowed. */
export function readVisit(name: string): unknown {
  try {
    const text = sessionStorage.getItem(keyFor(name));
    return text === null ? undefined : JSON.parse(text);
  } catch {
    return undefined;
  }
}

/** Returns a function that keeps a value for the visit that is open now, even when it is called after leaving. */
export function keepForVisit(name: string) {
  const key = keyFor(name);
  return (value: unknown) => {
    try {
      sessionStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage can be full or blocked. The page still works, but Back starts it afresh.
    }
  };
}

export const writeVisit = (name: string, value: unknown) => keepForVisit(name)(value);

/** Like `useState`, but Back, Forward and a reload bring the value back. A kept value that `isAllowed` refuses is dropped. */
export function useVisitState<T>(name: string, start: () => T, isAllowed: (value: unknown) => value is T) {
  const [value, setValue] = useState<T>(() => {
    const kept = readVisit(name);
    return isAllowed(kept) ? kept : start();
  });
  const keep = useCallback(
    (next: T) => {
      setValue(next);
      writeVisit(name, next);
    },
    [name],
  );
  return [value, keep] as const;
}

export const isNumber = (value: unknown): value is number => typeof value === 'number';
export const isTrueOrFalse = (value: unknown): value is boolean => typeof value === 'boolean';
