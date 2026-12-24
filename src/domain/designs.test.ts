import { expect, test } from 'vitest';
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
  expect(scoreSilhouette(heads).hiddenCount / heads.length).toBeLessThanOrEqual(0.1);
  expect(bouquet.stems.length).toBeLessThanOrEqual(catalog.vases.find(({ id }) => id === bouquet.vaseId)?.maxStems ?? 60);
});
