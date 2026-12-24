import { createContext } from 'react';

/** The right-hand end of the top bar, where a page can place its own count and main button. */
export const BarEnd = createContext<HTMLElement | null>(null);
