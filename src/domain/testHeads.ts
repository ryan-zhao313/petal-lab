import type { PlacedHead } from './geometry';
import type { StemAsset, StemRole } from './types';

/** Test helper: a bloom with sensible defaults. */
export function makeHead(overrides: Partial<StemAsset> & { x?: number; y?: number } = {}): PlacedHead {
  const { x = 0, y = 20, ...stem } = overrides;
  return {
    x,
    y,
    stem: {
      id: 'test',
      name: 'Test flower',
      role: 'focal',
      colorHex: '#d9778a',
      headDiameterCm: 5,
      headCount: 1,
      stemDiameterMm: 5,
      minLengthCm: 10,
      maxLengthCm: 60,
      ...stem,
    },
  };
}

export const headsOfRoles = (counts: Partial<Record<StemRole, number>>) =>
  Object.entries(counts).flatMap(([role, count]) =>
    Array.from({ length: count }, () => makeHead({ role: role as StemRole })),
  );
