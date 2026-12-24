import { expect, test } from 'vitest';
import { catalog } from './catalog';
import { bunches, challenges, stockFrom, type Challenge } from './store';
import { findPassingBouquet } from './testSolver';

test('adds up stems when a flower comes in more than one bunch', () => {
  expect(stockFrom(['babys-breath', 'garden-mix'])['babys-breath']).toBe(7);
});

test('every bunch contains only stems from the catalog', () => {
  const known = catalog.stems.map(({ id }) => id);
  expect(bunches.flatMap(({ contents }) => contents.map(({ stemId }) => stemId)).filter((id) => !known.includes(id))).toEqual([]);
});

function possibleBaskets(target: Challenge, basket: string[] = []): string[][] {
  const next = target.bunchIds.slice(basket.length ? target.bunchIds.indexOf(basket.at(-1)!) : 0);
  return basket.length === target.maxBunches ? [basket] : [basket, ...next.flatMap((id) => possibleBaskets(target, [...basket, id]))];
}

test.each(challenges.map((c) => [c.id, c] as const))('%s can be passed with the bunches it allows', (_id, target) => {
  const passes = possibleBaskets(target)
    .sort((a, b) => b.length - a.length)
    .some((basket) =>
      ['classic-cylinder', 'jam-jar'].some((vaseId) =>
        findPassingBouquet(stockFrom(basket), vaseId, ({ total }) => total >= catalog.rubrics[0]!.passScore),
      ),
    );
  expect(passes).toBe(true);
});
