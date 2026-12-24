import { expect, test } from 'vitest';
import { findPassingBouquet } from './findPassingBouquet';
import { stockFrom } from './store';
import { dealSurprise, twistProblem } from './surprise';

const dealt = Array.from({ length: 40 }, (_, i) => dealSurprise(`surprise-${(i * 7919).toString(36)}`)!);

test('the same link always deals the same set', () => {
  expect(dealSurprise('surprise-abc12')).toEqual(dealSurprise('surprise-abc12'));
  expect(new Set(dealt.map(({ vaseId, bunchIds }) => `${vaseId} ${bunchIds.join()}`)).size).toBeGreaterThan(35);
});

test('a made-up link is refused', () => {
  for (const id of ['surprise-', 'surprise-ABC', 'surprise-123456', 'corner-shop-trio']) expect(dealSurprise(id)).toBeNull();
});

test('every set can be passed with its own bunches and twist', () => {
  for (const { vaseId, bunchIds, twist } of dealt) {
    const allowed = Object.entries(stockFrom(bunchIds)).filter(([stemId]) => twist.kind !== 'season' || !twistProblem(twist, bunchIds, [stemId]));
    const isDone = ({ total }: { total: number }, stemIds: readonly string[]) => total >= 70 && twistProblem(twist, bunchIds, stemIds) === null;
    expect(findPassingBouquet(Object.fromEntries(allowed), vaseId, isDone), JSON.stringify({ vaseId, bunchIds, twist })).not.toBeNull();
  }
});

test('each twist says what is wrong, and stops once it is met', () => {
  const bunches = ['roses', 'greens', 'tulips'];
  expect(twistProblem({ kind: 'few', count: 2 }, bunches, ['rose', 'rose', 'ruscus'])).toBe('1 too many for this twist.');
  expect(twistProblem({ kind: 'few', count: 3 }, bunches, ['rose', 'rose', 'ruscus'])).toBeNull();
  expect(twistProblem({ kind: 'many', count: 4 }, bunches, ['rose', 'rose', 'ruscus'])).toBe('1 more to go.');
  expect(twistProblem({ kind: 'many', count: 3 }, bunches, ['rose', 'rose', 'ruscus'])).toBeNull();
  expect(twistProblem({ kind: 'every-bunch' }, bunches, ['rose', 'ruscus'])).toBe('Nothing from Ten tulips yet.');
  expect(twistProblem({ kind: 'every-bunch' }, bunches, ['rose', 'ruscus', 'tulip'])).toBeNull();
  expect(twistProblem({ kind: 'season', month: 10 }, bunches, ['rose', 'tulip'])).toMatch(/^Tulip is out of season/);
  expect(twistProblem({ kind: 'season', month: 4 }, bunches, ['rose', 'tulip'])).toBeNull();
});
