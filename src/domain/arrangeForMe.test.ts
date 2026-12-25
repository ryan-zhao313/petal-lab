import { expect, test } from 'vitest';
import { addStem } from './arrange';
import { arrangeForMe } from './arrangeForMe';
import { catalog } from './catalog';
import { scoreBouquet } from './scoreBouquet';
import type { Bouquet } from './types';

const rubric = catalog.rubrics[0]!;
const totalOf = (bouquet: Bouquet) => scoreBouquet(bouquet, catalog, rubric).total;

/** As a player on a phone does it: one flower after another, wherever each one lands. */
function pick(vaseId: string | null, stemIds: readonly string[]): Bouquet {
  const vase = catalog.vases.find(({ id }) => id === vaseId) ?? null;
  return stemIds.reduce<Bouquet>(
    ({ stems }, stemId) => ({
      vaseId,
      stems: [
        ...stems,
        addStem(
          stems,
          catalog.stems.find(({ id }) => id === stemId)!,
          vase,
        ),
      ],
    }),
    { vaseId, stems: [] },
  );
}

const MIXED = ['rose', 'rose', 'sunflower', 'carnation', 'carnation', 'tulip', 'babys-breath', 'ruscus', 'salal', 'ruscus'];

test.each([['classic-cylinder'], ['low-bowl'], [null]])('flowers in %s get a good shape', (vaseId) => {
  const picked = pick(vaseId, MIXED);
  const arranged = arrangeForMe(picked, rubric);
  expect(totalOf(arranged)).toBeGreaterThan(totalOf(picked));
  expect(arranged.stems.map(({ stemId }) => stemId).sort()).toEqual([...MIXED].sort());
});

test('colors, paper and ribbon stay as they were chosen', () => {
  const picked = pick(null, MIXED);
  picked.stems[0]!.colorId = 'white';
  const arranged = arrangeForMe({ ...picked, wrapId: 'kraft', ribbonId: 'plum' }, rubric);
  expect(arranged).toMatchObject({ wrapId: 'kraft', ribbonId: 'plum' });
  expect(arranged.stems.filter(({ colorId }) => colorId === 'white')).toHaveLength(1);
});

test('arranging twice changes nothing more, and an empty vase is left alone', () => {
  const once = arrangeForMe(pick('classic-cylinder', MIXED), rubric);
  expect(arrangeForMe(once, rubric)).toBe(once);
  const empty = pick('classic-cylinder', []);
  expect(arrangeForMe(empty, rubric)).toBe(empty);
});
