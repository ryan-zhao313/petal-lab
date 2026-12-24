import { expect, test } from 'vitest';
import { catalog } from './catalog';
import { decodeGift, encodeGift } from './gift';
import { parseBouquet } from './parseBouquet';
import { recipeOf } from './recipe';
import { scoreBouquet } from './scoreBouquet';
import type { Bouquet } from './types';

const put = (stemId: string, tiltDeg: number, colorId?: string) => ({ stemId, tiltDeg, cutLengthCm: 40, rimX: 0, ...(colorId && { colorId }) });
const bouquet: Bouquet = { vaseId: null, stems: [put('rose', 0, 'white'), put('rose', 20), put('tulip', -20, 'yellow')] };
const colorScore = (target: Bouquet) => scoreBouquet(target, catalog, catalog.rubrics[0]!).parts.find(({ part }) => part === 'color')!.score;

test('the chosen color is the one that gets scored', () => {
  const clash: Bouquet = { vaseId: null, stems: [put('rose', 0), put('gerbera', 20), put('hydrangea', -20), put('tulip', 10)] };
  const calmer = { ...clash, stems: [put('rose', 0), put('gerbera', 20), put('hydrangea', -20, 'white'), put('tulip', 10, 'white')] };
  expect(colorScore(calmer)).toBeGreaterThan(colorScore(clash));
});

test('the shopping list keeps colors apart', () => {
  expect(recipeOf(bouquet).map(({ name }) => name)).toEqual(['Rose, white', 'Rose', 'Tulip, yellow']);
});

test('colors survive a gift link', () => {
  expect(decodeGift(encodeGift({ bouquet, to: '', from: '', note: '' }))?.bouquet).toEqual(bouquet);
});

test('a link made before colors existed still opens', () => {
  const oldLink = Buffer.from(JSON.stringify([1, null, ['rose'], [[0, 0, 40]], '', '', ''])).toString('base64url');
  expect(decodeGift(oldLink)?.bouquet.stems).toEqual([put('rose', 0)]);
});

test('a color the flower does not come in is rejected', () => {
  expect(parseBouquet({ vaseId: null, stems: [put('rose', 0, 'blue')] }, catalog)).toBeNull();
  expect(parseBouquet({ vaseId: null, stems: [put('sunflower', 0, 'white')] }, catalog)).toBeNull();
});
