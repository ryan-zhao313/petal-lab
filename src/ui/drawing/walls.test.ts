import { expect, test } from 'vitest';
import { designs } from '../../domain/designs';
import { wallFor, wallsFor } from './walls';

test('a wall is never close to the color of its flowers', () => {
  expect(wallFor(['#f2b632'])).not.toBe('#f6cf5e');
  expect(wallFor(['#8fa8d8'])).not.toBe('#9cc9de');
  expect(wallFor(['#f4c9b8'])).not.toBe('#f3b7a6');
});

test('neighbors in the shop window stand on different walls', () => {
  const walls = wallsFor(designs.map(({ bouquet }) => bouquet));
  expect(walls.filter((wall, i) => wall === walls[i + 1])).toEqual([]);
});
