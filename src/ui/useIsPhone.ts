import { useSyncExternalStore } from 'react';

/** The same width as the phone rules in styles.css. */
const phone = globalThis.matchMedia?.('(max-width: 52rem)');

function listen(onChange: () => void) {
  phone?.addEventListener('change', onChange);
  return () => phone?.removeEventListener('change', onChange);
}

export const useIsPhone = () => useSyncExternalStore(listen, () => phone?.matches ?? false);
