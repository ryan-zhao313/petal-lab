import { expect, test } from 'vitest';
import { arrangeDome } from './arrange';
import { catalog } from './catalog';
import { designs } from './designs';
import { placeHeads } from './geometry';
import { HAND_TIED_HANDLE, scoreBouquet } from './scoreBouquet';
import { scoreSilhouette } from './scoreSilhouette';

const MIN_EXAMPLE_SCORE = 85;

test.each(designs.map((design) => [design.id, design] as const))('%s is good enough to learn from', (_id, { bouquet }) => {
  const { total, parts } = scoreBouquet(bouquet, catalog, catalog.rubrics[0]!);
  expect(total, parts.map(({ part, score, tip }) => `${part} ${Math.round(score * 100)} ${tip ?? ''}`).join('\n')).toBeGreaterThanOrEqual(MIN_EXAMPLE_SCORE);
  const heads = placeHeads(bouquet.stems, catalog.stems, (catalog.vases.find(({ id }) => id === bouquet.vaseId) ?? HAND_TIED_HANDLE).heightCm);
  expect(scoreSilhouette(heads).hidden.length / heads.length).toBeLessThanOrEqual(0.1);
  expect(bouquet.stems.length).toBeLessThanOrEqual(catalog.vases.find(({ id }) => id === bouquet.vaseId)?.maxStems ?? 60);
});

test('a design can ask for a color, and a misspelled one is caught', () => {
  expect(arrangeDome(null, ['rose:white', 'rose']).stems.map(({ colorId }) => colorId)).toEqual(['white', undefined]);
  expect(() => arrangeDome(null, ['rose:plaid'])).toThrow('Unknown stem: rose:plaid');
});

test('there is a holiday design in every size', () => {
  const holiday = designs.filter(({ moments }) => moments.includes('Holiday'));
  expect(new Set(holiday.map(({ bouquet: { stems } }) => (stems.length <= 8 ? 'small' : stems.length <= 14 ? 'medium' : 'large'))).size).toBe(3);
});
