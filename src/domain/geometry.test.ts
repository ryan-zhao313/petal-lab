import { expect, test } from 'vitest';
import { band, headPosition } from './geometry';

test('band gives full marks inside the range and falls in a straight line outside it', () => {
  expect(band(1.3, [1.3, 1.7], 0.8)).toBe(1);
  expect(band(2.1, [1.3, 1.7], 0.8)).toBeCloseTo(0.5);
  expect(band(0.9, [1.3, 1.7], 0.8)).toBeCloseTo(0.5);
  expect(band(9, [1.3, 1.7], 0.8)).toBe(0);
});

test('an upright stem stands above the rim by its length minus the vase height', () => {
  expect(headPosition({ stemId: 'rose', rimX: 2, tiltDeg: 0, cutLengthCm: 50 }, 20)).toEqual({ x: 2, y: 30 });
});

test('a leaning stem uses more of its length inside the vase', () => {
  const head = headPosition({ stemId: 'rose', rimX: 0, tiltDeg: 60, cutLengthCm: 50 }, 20);
  expect(head.y).toBeCloseTo(5);
  expect(head.x).toBeCloseTo(8.66);
});
