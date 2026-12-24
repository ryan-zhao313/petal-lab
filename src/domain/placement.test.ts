import { expect, test } from 'vitest';
import { catalog } from './catalog';
import { headPosition } from './geometry';
import { aimStem, MAX_TILT_DEGREES, nextStem, tiltStem } from './placement';

const vase = catalog.vases.find(({ id }) => id === 'classic-cylinder')!;
const rose = catalog.stems.find(({ id }) => id === 'rose')!;
const placed = { stemId: 'rose', rimX: 0, tiltDeg: 0, cutLengthCm: 45 };

test.each([
  [0, 25],
  [12, 20],
  [-18, 15],
])('dragging a bloom to %i, %i puts it there', (x, y) => {
  const head = headPosition(aimStem(placed, rose, { x, y }, vase), vase.heightCm);
  expect(head.x).toBeCloseTo(x, 0);
  expect(head.y).toBeCloseTo(y, 0);
});

test('a stem cannot be dragged longer than it was bought or shorter than its limit', () => {
  expect(aimStem(placed, rose, { x: 0, y: 90 }, vase).cutLengthCm).toBe(rose.maxLengthCm);
  expect(aimStem(placed, rose, { x: 0, y: -60 }, vase).cutLengthCm).toBe(rose.minLengthCm);
});

test('a leaning stem crosses the rim on the side it leans to, inside the vase', () => {
  const leaning = tiltStem(placed, 200, vase);
  expect(leaning.tiltDeg).toBe(MAX_TILT_DEGREES);
  expect(leaning.rimX).toBeGreaterThan(0);
  expect(leaning.rimX).toBeLessThan(vase.rimDiameterCm / 2);
});

test('the first stem arrives uncut and later stems are cut to match the last one', () => {
  expect(nextStem([], rose, vase).cutLengthCm).toBe(rose.maxLengthCm);
  expect(nextStem([{ ...placed, cutLengthCm: 33 }], rose, vase).cutLengthCm).toBe(33);
});

test('new stems fan out instead of landing on top of each other', () => {
  const stems = Array.from({ length: 6 }).reduce<ReturnType<typeof nextStem>[]>((all) => [...all, nextStem(all, rose, vase)], []);
  expect(new Set(stems.map(({ tiltDeg }) => tiltDeg)).size).toBe(6);
});

test('hand-tied stems start criss-crossed, like a beginner would hold them', () => {
  expect(nextStem([], rose, vase).lean).toBeUndefined();
  const first = nextStem([], rose, null);
  expect([first.lean, nextStem([first], rose, null).lean]).toEqual(['cw', 'ccw']);
});
