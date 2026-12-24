import { expect, test } from 'vitest';
import { arrangeDome } from './arrange';
import { catalog } from './catalog';
import { vaseAdvice } from './vaseAdvice';
import { scoreBouquet } from './scoreBouquet';

test.each(catalog.vases.filter(({ pins }) => !pins).map(({ id }) => id))('%s has advice and an example worth copying', (vaseId) => {
  const { exampleStemIds } = vaseAdvice[vaseId]!;
  expect(scoreBouquet(arrangeDome(vaseId, exampleStemIds), catalog, catalog.rubrics[0]!).total).toBeGreaterThanOrEqual(85);
});
