import { expect, test } from 'vitest';
import { packStems, scoreSpiral, type Lean } from './scoreSpiral';

const leans = (pattern: string): Lean[] => [...pattern].map((c) => (c === 'c' ? 'cw' : 'ccw'));

test('stems that all lean one way score 1, in either direction', () => {
  expect(scoreSpiral(leans('cccccccc')).score).toBeCloseTo(1);
  expect(scoreSpiral(leans('wwwwwwww')).score).toBeCloseTo(1);
});

test('one crossed stem loses some marks and an even split loses most', () => {
  const oneWrong = scoreSpiral(leans('cccwcccc'));
  const split = scoreSpiral(leans('cwcwcwcw'));
  expect(oneWrong.score).toBeLessThan(0.9);
  expect(oneWrong.score).toBeGreaterThan(split.score);
  expect(split.score).toBeLessThan(0.3);
  expect(oneWrong.crossedCount).toBe(1);
});

test('no stems scores 0, not NaN', () => {
  expect(scoreSpiral([]).score).toBe(0);
});

const stems = Array.from({ length: 24 }, (_, i) => ({ lean: 'cw' as const, diameterMm: 3 + (i % 5) * 2 }));

test('packing the same stems twice gives exactly the same result', () => {
  expect(packStems(stems)).toEqual(packStems(stems));
});

test('packed stems barely overlap and stay in a tight bundle', () => {
  const { discs, diameterMm } = packStems(stems);
  for (const [i, a] of discs.entries()) {
    for (const b of discs.slice(i + 1)) {
      expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(a.radius + b.radius - 0.5);
    }
  }
  const stemArea = discs.reduce((area, disc) => area + disc.radius ** 2, 0);
  expect(stemArea / (diameterMm / 2) ** 2).toBeGreaterThan(0.5);
});
