import { createContext } from 'react';

/** The strip above the stage. It stays in view on a phone, so a lesson shows its current step there. */
export const StageTop = createContext<HTMLElement | null>(null);
