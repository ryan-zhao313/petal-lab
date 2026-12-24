import { expect, test } from 'vitest';
import { catalog } from './catalog';
import { puzzles } from './puzzles';
import { scoreBouquet } from './scoreBouquet';
import type { Bouquet } from './types';

const partScores = (bouquet: Bouquet) =>
  Object.fromEntries(scoreBouquet(bouquet, catalog, catalog.rubrics[0]!).parts.map(({ part, score }) => [part, score]));

test.each(puzzles.map((puzzle) => [puzzle.id, puzzle] as const))('%s has one clear fault, and fixing it helps', (_id, { answer, broken, fixed }) => {
  const { [answer]: faulty, ...others } = partScores(broken);
  expect(faulty).toBeLessThan(0.65);
  expect(Math.min(...Object.values(others)), JSON.stringify({ faulty, others })).toBeGreaterThan(faulty! + 0.2);
  expect(partScores(fixed)[answer]).toBeGreaterThan(0.75);
});
