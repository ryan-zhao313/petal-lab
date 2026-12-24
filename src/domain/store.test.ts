import { expect, test } from 'vitest';
import { arrangeDome } from './arrange';
import { catalog } from './catalog';
import { scoreBouquet } from './scoreBouquet';
import { bunches, challenges, stockFrom, type Challenge } from './store';
import { findPassingBouquet } from './findPassingBouquet';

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

const dinner = challenges.find(({ id }) => id === 'dinner-in-an-hour')!;
const roleOf = (stemId: string) => catalog.stems.find(({ id }) => id === stemId)!.role;
const reportFor = (basket: readonly string[], stemIds: readonly string[]) =>
  scoreBouquet(arrangeDome('classic-cylinder', stemIds), catalog, catalog.rubrics[0]!, stockFrom(basket));

test('the coach only asks for stems that are still in the bunches', () => {
  const words = { focal: 'big flower', secondary: 'medium flowers', filler: 'small flowers', greenery: 'leaves' };
  const wrong: string[] = [];
  for (const basket of possibleBaskets(dinner).filter(({ length }) => length > 0)) {
    const waiting = Object.entries(stockFrom(basket)).flatMap(([id, count]) => Array<string>(count).fill(id));
    for (let count = 1; count <= waiting.length; count++) {
      const left = waiting.slice(count).map(roleOf);
      const tip = reportFor(basket, waiting.slice(0, count)).parts.find(({ part }) => part === 'balance')!.tip ?? '';
      const asked = /(?:Add|add) (?:one|a few)(?: more)? (.*?)(?: to | around |\.)/.exec(tip)?.[1];
      if (asked && !left.some((role) => asked === words[role])) wrong.push(`${basket.join('+')} after ${count}: ${tip}`);
    }
  }
  expect(wrong).toEqual([]);
});

test('two kinds of bunches can earn full Variety', () => {
  const stemIds = ['sunflower', 'sunflower', 'sunflower', 'ruscus', 'silver-dollar-eucalyptus', 'ruscus', 'silver-dollar-eucalyptus'];
  const variety = (basket: readonly string[]) => reportFor(basket, stemIds).parts.find(({ part }) => part === 'balance')!.score;
  expect(variety(['sunflowers', 'greens'])).toBe(1);
  expect(variety(['sunflowers', 'greens', 'carnations'])).toBeLessThan(0.7);
});

test('one kind of flower still lacks variety, and the coach says how to get more', () => {
  const balance = reportFor(['sunflowers'], ['sunflower', 'sunflower', 'sunflower']).parts.find(({ part }) => part === 'balance')!;
  expect(balance.score).toBeLessThan(0.5);
  expect(balance.tip).toBe('Your bunches hold only big flowers. Tap Change bunches to mix in something else.');
});
