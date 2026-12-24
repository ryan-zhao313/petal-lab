import { expect, test } from 'vitest';
import { catalog } from './catalog';
import { flowerGuide } from './flowerGuide';

test('every stem has a complete guide entry, and no entry is left over', () => {
  expect(Object.keys(flowerGuide).sort()).toEqual(catalog.stems.map(({ id }) => id).sort());
  for (const { season, vaseLifeDays: [min, max], care } of Object.values(flowerGuide)) {
    expect(season).not.toBe('');
    expect(care).not.toBe('');
    expect(min).toBeGreaterThan(0);
    expect(max).toBeGreaterThanOrEqual(min);
  }
});
