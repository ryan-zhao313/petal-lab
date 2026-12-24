import { expect, test } from 'vitest';
import { catalog } from './catalog';
import { MAX_STEMS, parseBouquet } from './parseBouquet';

const stem = { stemId: 'rose', rimX: 1, tiltDeg: 10, cutLengthCm: 40 };
const bouquet = { vaseId: 'jam-jar', stems: [stem] };

test('returns a valid bouquet, dropping fields it does not know', () => {
  expect(parseBouquet({ ...bouquet, extra: 1, stems: [{ ...stem, onclick: 'x' }] }, catalog)).toEqual(bouquet);
  expect(parseBouquet({ vaseId: null, stems: [{ ...stem, lean: 'ccw' }] }, catalog)?.stems[0]?.lean).toBe('ccw');
});

test.each([
  ['text', 'hello'],
  ['null', null],
  ['an unknown vase', { ...bouquet, vaseId: 'bucket' }],
  ['an unknown flower', { ...bouquet, stems: [{ ...stem, stemId: 'triffid' }] }],
  ['a length that is not a number', { ...bouquet, stems: [{ ...stem, cutLengthCm: '40' }] }],
  ['a length longer than the stem', { ...bouquet, stems: [{ ...stem, cutLengthCm: 400 }] }],
  ['a tilt past the limit', { ...bouquet, stems: [{ ...stem, tiltDeg: 89 }] }],
  ['a stem far outside the vase', { ...bouquet, stems: [{ ...stem, rimX: 500 }] }],
  ['a made-up lean', { ...bouquet, stems: [{ ...stem, lean: 'up' }] }],
  ['too many stems', { ...bouquet, stems: Array(MAX_STEMS + 1).fill(stem) }],
])('rejects %s', (_name, input) => {
  expect(parseBouquet(input, catalog)).toBeNull();
});
