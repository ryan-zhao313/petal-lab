import { expect, test } from 'vitest';
import { HARMONIES, missBy, hexToOklch, scoreColor } from './scoreColor';
import { makeHead } from './testHeads';

const bouquetOf = (...colors: string[]) => colors.map((colorHex, i) => makeHead({ colorHex, name: `Flower ${i + 1}` }));

test('converts a known color to OKLCH', () => {
  const red = hexToOklch('#ff0000');
  expect(red.lightness).toBeCloseTo(0.628, 2);
  expect(red.chroma).toBeCloseTo(0.258, 2);
  expect(red.hue).toBeCloseTo(29.2, 0);
});

test.each([
  ['monochrome', ['#e58fa5', '#c9506f', '#f0b6c4']],
  ['analogous', ['#e8623d', '#f2b632', '#f29a4a']],
  ['complementary', ['#f29a4a', '#4a9bd9']],
  ['triadic', ['#ff4040', '#30b050', '#4a60ff']],
])('recognises a %s bouquet', (harmony, colors) => {
  const result = scoreColor(bouquetOf(...colors));
  expect(result.harmony).toBe(harmony);
  expect(result.score).toBeGreaterThan(0.9);
});

test('treats pinks either side of 0 degrees as close together', () => {
  const pinks = ['#e58fb5', '#e58f95'];
  const [a, b] = pinks.map((hex) => hexToOklch(hex).hue);
  expect(Math.abs(a! - b!)).toBeGreaterThan(300);
  expect(scoreColor(bouquetOf(...pinks)).score).toBe(1);
});

test('scores a rainbow low and names a flower to swap', () => {
  const result = scoreColor(bouquetOf('#ff4040', '#d9c020', '#30b050', '#20b0c0', '#4a60ff', '#c040d0'));
  expect(result.score).toBeLessThan(0.6);
  expect(result.outlier).toMatch(/^Flower/);
});

test('white flowers go with anything', () => {
  expect(scoreColor(bouquetOf('#f7f6f0', '#ffffff')).score).toBe(1);
});

test('greenery is not judged as a color', () => {
  const pinkAndLeaf = [...bouquetOf('#e58fa5'), makeHead({ role: 'greenery', colorHex: '#30b050' })];
  expect(scoreColor(pinkAndLeaf).harmony).toBe('monochrome');
});

test('an empty bouquet scores 0', () => {
  expect(scoreColor([]).score).toBe(0);
});

test('a color plan wraps around the wheel and includes its opposite', () => {
  const opposites = HARMONIES.find(({ name }) => name === 'complementary')!;
  expect([350, 10, 170, 190].map((hue) => missBy(hue, 0, opposites))).toEqual([0, 0, 0, 0]);
  expect(missBy(90, 0, opposites)).toBe(75);
});
