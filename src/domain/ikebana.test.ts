import { expect, test } from 'vitest';
import { ikebanaStyles, measure } from './ikebana';

test.each([
  ['sogetsu-upright', [54, 41, 30]],
  ['ohara-upright', [36, 24, 18]],
])('%s cuts each stem to its school’s share of the one before', (id, lengths) => {
  expect(measure(ikebanaStyles.find((style) => style.id === id)!).map(({ lengthCm }) => lengthCm)).toEqual(lengths);
});
