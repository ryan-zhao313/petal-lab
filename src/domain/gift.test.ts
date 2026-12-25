import { expect, test } from 'vitest';
import { arrangeDome } from './arrange';
import { decodeGift, encodeGift, type Gift } from './gift';

const bouquet = arrangeDome('classic-cylinder', ['rose', 'rose', 'rose', 'carnation', 'babys-breath', 'silver-dollar-eucalyptus']);
const gift: Gift = { bouquet, to: 'Zoë', from: '李雷', note: 'Happy birthday 🎉\nSee you soon!' };

/** Packs any value the way a real link is packed, to test links that were tampered with. */
const pack = (value: unknown) => Buffer.from(JSON.stringify(value)).toString('base64url');

test('a gift survives the round trip, with accents, emoji and line breaks', () => {
  expect(decodeGift(encodeGift(gift))).toEqual(gift);
});

test('a gift keeps the row a flower was moved to, in a vase or hand-tied', () => {
  for (const vaseId of ['classic-cylinder', null]) {
    const [first, ...rest] = arrangeDome(vaseId, ['rose', 'tulip']).stems;
    const moved = { ...gift, bouquet: { vaseId, stems: [{ ...first!, row: 'back' as const }, ...rest] } };
    expect(decodeGift(encodeGift(moved))).toEqual(moved);
  }
});

test('a hand-tied gift keeps its spiral', () => {
  const tied = { ...gift, bouquet: arrangeDome(null, ['rose', 'tulip', 'ruscus']) };
  expect(decodeGift(encodeGift(tied))).toEqual(tied);
});

test('paper and ribbon survive a gift link, together or alone', () => {
  const tied = arrangeDome(null, ['rose', 'tulip', 'ruscus']);
  for (const finish of [{ wrapId: 'brown-bag', ribbonId: 'twine' }, { ribbonId: 'gold' }, { wrapId: 'tissue' }]) {
    const wrapped = { ...gift, bouquet: { ...tied, ...finish } };
    expect(decodeGift(encodeGift(wrapped))).toEqual(wrapped);
  }
});

test('a 25-stem gift with a full note stays under 2,000 characters', () => {
  const big = arrangeDome(
    'classic-cylinder',
    Array.from({ length: 25 }, (_, i) => ['silver-dollar-eucalyptus', 'alstroemeria', 'rose'][i % 3]!),
  );
  const link = encodeGift({ bouquet: big, to: 'a'.repeat(40), from: 'b'.repeat(40), note: 'c'.repeat(280) });
  expect(link.length).toBeLessThan(2000);
  expect(link).toMatch(/^[\w-]+$/);
});

test.each([
  ['nothing', ''],
  ['random text', 'not a gift!'],
  ['a link cut short', encodeGift(gift).slice(0, 60)],
  ['a future version', pack([2, null, ['rose'], [[0, 0, 40]], '', '', ''])],
  ['an unknown flower', pack([1, null, ['triffid'], [[0, 0, 40]], '', '', ''])],
  ['a stem that points at no flower', pack([1, null, ['rose'], [[4, 0, 40]], '', '', ''])],
  ['a tilt that is not a number', pack([1, null, ['rose'], [[0, 'x', 40]], '', '', ''])],
  ['paper that does not exist', pack([1, null, ['rose'], [[0, 0, 40]], '', '', '', 'gold-leaf', 0])],
  ['paper around a vase', pack([1, 'jam-jar', ['rose'], [[0, 0, 40]], '', '', '', 'tissue', 0])],
  ['no stems', pack([1, null, [], [], '', '', ''])],
  ['a note that is not text', pack([1, null, ['rose'], [[0, 0, 40]], '', '', { a: 1 }])],
  ['a note that is too long', pack([1, null, ['rose'], [[0, 0, 40]], '', '', 'x'.repeat(281)])],
  ['a huge link', 'A'.repeat(20_000)],
])('rejects %s', (_name, link) => {
  expect(decodeGift(link)).toBeNull();
});
