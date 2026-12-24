import type { PlacedStem, StemAsset, StemRole } from './types';

/** Flowers stand in rows, like people in a class photo. */
export const ROWS = ['back', 'middle', 'front'] as const;
export type Row = (typeof ROWS)[number];

const USUAL_ROW: Record<StemRole, Row> = { greenery: 'back', filler: 'back', secondary: 'middle', focal: 'front' };

export const rowOf = ({ row }: Pick<PlacedStem, 'row'>, stem: StemAsset): Row => row ?? USUAL_ROW[stem.role];
