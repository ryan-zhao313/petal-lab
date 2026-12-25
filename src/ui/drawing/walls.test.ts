import { expect, test } from 'vitest';
import { designs } from '../../domain/designs';
import { plantHills, wallFor, wallsFor } from './walls';

test('a wall is never close to the color of its flowers', () => {
  expect(wallFor(['#f2b632'])).not.toBe('#f6cf5e');
  expect(wallFor(['#8fa8d8'])).not.toBe('#9cc9de');
  expect(wallFor(['#f4c9b8'])).not.toBe('#f6bdb0');
});

test('pictures beside each other stand on different walls', () => {
  const walls = wallsFor(designs.map(({ bouquet }) => [bouquet]));
  expect(walls.filter((wall, i) => wall === walls[i + 1])).toEqual([]);
});

test('every design is planted once, however many fit on a hill', () => {
  for (const perHill of [2, 4]) {
    const planted = plantHills(designs, perHill).flatMap((hill) => hill.planted);
    expect(new Set(planted)).toEqual(new Set(designs));
    expect(planted).toHaveLength(designs.length);
  }
});
