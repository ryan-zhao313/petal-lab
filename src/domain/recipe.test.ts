import { expect, test } from 'vitest';
import { cutListOf, recipeOf } from './recipe';

const put = (stemId: string, cutLengthCm: number) => ({ stemId, rimX: 0, tiltDeg: 0, cutLengthCm });
const bouquet = { vaseId: null, stems: [put('rose', 42.4), put('tulip', 30), put('rose', 38.2), put('rose', 42.1)] };

test('the shopping list counts each flower once', () => {
  expect(recipeOf(bouquet)).toEqual([
    { name: 'Rose', count: 3 },
    { name: 'Tulip', count: 1 },
  ]);
});

test('the cutting list groups equal lengths, longest first', () => {
  expect(cutListOf(bouquet)).toEqual([
    {
      name: 'Rose',
      cuts: [
        { lengthCm: 42, count: 2 },
        { lengthCm: 38, count: 1 },
      ],
    },
    { name: 'Tulip', cuts: [{ lengthCm: 30, count: 1 }] },
  ]);
});
