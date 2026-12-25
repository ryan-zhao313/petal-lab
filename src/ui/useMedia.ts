import { useCallback, useSyncExternalStore } from 'react';

/** As wide as a phone held upright. The same width is used in `styles.css`. */
export const NARROW = '(max-width: 40rem)';
/** A phone held either way. There is no room on it to place a flower by hand. */
export const PHONE = `${NARROW}, (pointer: coarse) and (max-height: 32rem)`;

export function useMedia(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const media = window.matchMedia?.(query);
      media?.addEventListener('change', onChange);
      return () => media?.removeEventListener('change', onChange);
    },
    [query],
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia?.(query).matches ?? false);
}
