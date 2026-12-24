import { expect, test } from 'vitest';
import { catalog } from './catalog';
import { basketTotal, budgetChallenges, stockFrom, storeBunches, whyCannotAdd, type BudgetChallenge } from './store';
import { findPassingBouquet } from './testSolver';

const challenge = budgetChallenges.find(({ id }) => id === 'corner-shop-trio')!;

test('stops at the bunch limit', () => {
  expect(whyCannotAdd(['greens', 'greens'], 'greens', challenge)).toBeNull();
  expect(whyCannotAdd(['greens', 'greens', 'greens'], 'greens', challenge)).toBe('Basket full');
});

test('stops at the budget, but allows spending all of it', () => {
  const exact = { ...challenge, budgetCents: basketTotal(['roses', 'carnations']) };
  expect(whyCannotAdd(['roses'], 'carnations', exact)).toBeNull();
  expect(whyCannotAdd(['roses'], 'carnations', { ...exact, budgetCents: exact.budgetCents - 1 })).toBe('Over budget');
});

test('adds up stems when a flower comes in more than one bunch', () => {
  expect(stockFrom(['babys-breath', 'garden-mix'])['babys-breath']).toBe(7);
});

test('every bunch contains only stems from the catalog', () => {
  const known = catalog.stems.map(({ id }) => id);
  expect(storeBunches.flatMap(({ contents }) => contents.map(({ stemId }) => stemId)).filter((id) => !known.includes(id))).toEqual([]);
});

function affordableBaskets(target: BudgetChallenge, basket: string[] = []): string[][] {
  const next = target.bunchIds.slice(basket.length ? target.bunchIds.indexOf(basket.at(-1)!) : 0);
  return [basket, ...next.filter((id) => !whyCannotAdd(basket, id, target)).flatMap((id) => affordableBaskets(target, [...basket, id]))];
}

test.each(budgetChallenges.map((c) => [c.id, c] as const))('%s can be passed within its budget', (_id, target) => {
  const passes = affordableBaskets(target)
    .sort((a, b) => b.length - a.length)
    .some((basket) =>
      ['classic-cylinder', 'jam-jar'].some((vaseId) =>
        findPassingBouquet(stockFrom(basket), vaseId, ({ total }) => total >= catalog.rubrics[0]!.passScore),
      ),
    );
  expect(passes).toBe(true);
});
