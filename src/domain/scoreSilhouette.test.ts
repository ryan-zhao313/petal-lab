import { expect, test } from 'vitest';
import { scoreSilhouette } from './scoreSilhouette';
import { makeHead } from './testHeads';

const fan = [-60, -40, -20, 0, 20, 40, 60].map((degrees) => {
  const angle = (degrees * Math.PI) / 180;
  return makeHead({ x: 20 * Math.sin(angle), y: 20 * Math.cos(angle) });
});

test('an even fan scores 1', () => {
  expect(scoreSilhouette(fan).score).toBeCloseTo(1);
});

test('a one-sided bouquet has no symmetry and names the heavy side', () => {
  const result = scoreSilhouette(fan.filter((head) => head.x > 1));
  expect(result.symmetry).toBe(0);
  expect(result.heavySide).toBe('right');
});

test('flowers bunched in one spot leave gaps', () => {
  expect(scoreSilhouette(Array.from({ length: 7 }, () => makeHead())).coverage).toBeCloseTo(1 / 7);
});

test('a single upright flower is not marked down for gaps', () => {
  expect(scoreSilhouette([makeHead()]).score).toBe(1);
});

test('an empty bouquet scores 0, not NaN', () => {
  expect(scoreSilhouette([]).score).toBe(0);
});

test('a small bloom covered by a big one counts as hidden and costs marks', () => {
  const covered = scoreSilhouette([...fan, makeHead({ headDiameterCm: 3, x: 0, y: 19 })]);
  expect(covered.hidden).toEqual([7]);
  expect(covered.score).toBeLessThan(scoreSilhouette(fan).score - 0.1);
});

test('two equal blooms in one spot hide one bloom, not two', () => {
  expect(scoreSilhouette([makeHead(), makeHead()]).hidden).toEqual([0]);
});

test('leaves may sit behind flowers', () => {
  expect(scoreSilhouette([makeHead(), makeHead({ role: 'greenery' })]).hidden).toEqual([]);
});

test('four or more flowers cut level lose marks, and two or three do not', () => {
  const level = (count: number) => Array.from({ length: count }, (_, i) => makeHead({ x: (i - (count - 1) / 2) * 9, y: 20 }));
  expect(scoreSilhouette(level(3)).layers).toBe(1);
  expect(scoreSilhouette(level(5)).layers).toBe(0);
});
