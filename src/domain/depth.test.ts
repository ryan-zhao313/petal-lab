import { expect, test } from 'vitest';
import { catalog } from './catalog';
import { designs } from './designs';
import { depthsOf } from './depth';
import { placeHeads } from './geometry';
import { HAND_TIED_HANDLE } from './scoreBouquet';

const headsOf = (id: string) => {
  const { bouquet } = designs.find((design) => design.id === id)!;
  return placeHeads(bouquet.stems, catalog.stems, (catalog.vases.find((vase) => vase.id === bouquet.vaseId) ?? HAND_TIED_HANDLE).heightCm);
};

test('a bouquet is round, with flowers in front and behind', () => {
  for (const id of ['first-dates', 'winter-berries', 'hand-tied-romance']) {
    const heads = headsOf(id);
    const depths = depthsOf(heads);
    const halfWidth = Math.max(...heads.map(({ x }) => Math.abs(x)));
    expect(Math.max(...depths)).toBeGreaterThan(halfWidth * 0.4);
    expect(Math.min(...depths)).toBeLessThan(-halfWidth * 0.4);
    expect(Math.max(...depths.map(Math.abs))).toBeLessThanOrEqual(halfWidth * 1.05);
  }
});

test('a single stem stands in the middle', () => {
  expect(depthsOf(headsOf('first-dates').slice(0, 1))).toEqual([0]);
});
