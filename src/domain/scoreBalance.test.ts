import { expect, test } from 'vitest';
import { catalog } from './catalog';
import { scoreBalance } from './scoreBalance';
import { headsOfRoles } from './testHeads';

const ideal = catalog.rubrics[0]!.idealRoleShare;

test('a mix inside every ideal range scores 1', () => {
  const result = scoreBalance(headsOfRoles({ focal: 3, secondary: 3, filler: 2, greenery: 2 }), ideal);
  expect(result.score).toBe(1);
  expect(result.shares.focal).toBeCloseTo(0.3);
});

test('a bouquet of only focal flowers scores low', () => {
  expect(scoreBalance(headsOfRoles({ focal: 5 }), ideal).score).toBeLessThan(0.35);
});

test('an empty bouquet scores 0, not NaN', () => {
  expect(scoreBalance([], ideal).score).toBe(0);
});
