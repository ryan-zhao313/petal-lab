import { expect, test } from 'vitest';
import { isInSeason } from './season';

test('a summer flower swaps halves of the year south of the equator', () => {
  expect(isInSeason('sunflower', 7, 'north')).toBe(true);
  expect(isInSeason('sunflower', 1, 'north')).toBe(false);
  expect(isInSeason('sunflower', 1, 'south')).toBe(true);
  expect(isInSeason('sunflower', 7, 'south')).toBe(false);
});

test('a season can run over the new year', () => {
  expect([11, 12, 1, 4].map((month) => isInSeason('anemone', month, 'north'))).toEqual([true, true, true, true]);
  expect([5, 10].map((month) => isInSeason('anemone', month, 'north'))).toEqual([false, false]);
});

test('all-year flowers are always in season', () => {
  expect(isInSeason('carnation', 1, 'north') && isInSeason('carnation', 7, 'south')).toBe(true);
});
