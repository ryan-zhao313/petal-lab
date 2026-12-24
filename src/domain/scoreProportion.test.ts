import { expect, test } from 'vitest';
import { placeHeads, type PlacedHead } from './geometry';
import { catalog } from './catalog';
import { scoreProportion } from './scoreProportion';

const vase = catalog.vases.find((v) => v.id === 'classic-cylinder')!;
const rubric = catalog.rubrics[0]!;

function heads(tallest: number, halfWidth: number): PlacedHead[] {
  const stem = { ...catalog.stems[0]!, headDiameterCm: 6 };
  return [
    { stem, x: 0, y: tallest - 3 },
    { stem, x: -(halfWidth - 3), y: tallest / 2 },
    { stem, x: halfWidth - 3, y: tallest / 2 },
  ];
}

test('a bouquet 1.5 times the vase height and about as wide as it is tall scores 1', () => {
  expect(scoreProportion(heads(30, 15), vase.heightCm, vase.idealHeightRatio, rubric.idealWidthRatio).score).toBe(1);
});

test.each([
  ['too tall', 46],
  ['too short', 12],
])('a bouquet that is %s loses marks', (_name, tallest) => {
  const result = scoreProportion(heads(tallest, tallest / 2), vase.heightCm, vase.idealHeightRatio, rubric.idealWidthRatio);
  expect(result.score).toBeLessThan(0.65);
  expect(result.heightRatio).toBeCloseTo(tallest / 20);
});

test('an empty bouquet scores 0, not NaN', () => {
  expect(scoreProportion([], vase.heightCm, vase.idealHeightRatio, rubric.idealWidthRatio).score).toBe(0);
});

test('placeHeads ignores stems the catalog does not know', () => {
  const stems = [{ stemId: 'plastic', rimX: 0, tiltDeg: 0, cutLengthCm: 40 }];
  expect(placeHeads(stems, catalog.stems, 20)).toEqual([]);
});
