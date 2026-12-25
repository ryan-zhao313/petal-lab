import { expect, test } from 'vitest';
import { catalog } from './catalog';
import { flowerFacts } from './flowerFacts';
import { flowerGuide } from './flowerGuide';

test('every fact belongs to a flower in the catalog', () => {
  const known = catalog.stems.map(({ id }) => id);
  expect(Object.keys(flowerFacts).filter((id) => !known.includes(id))).toEqual([]);
});

test.each(catalog.stems.filter(({ id }) => flowerFacts[id]?.acrossCm).map((stem) => [stem.id, stem] as const))(
  '%s is drawn at a size that is really sold',
  (id, stem) => {
    const [min, max] = flowerFacts[id]!.acrossCm!;
    expect(stem.headDiameterCm).toBeGreaterThanOrEqual(min);
    expect(stem.headDiameterCm).toBeLessThanOrEqual(max);
    expect(flowerFacts[id]!.sizeSource).toBeDefined();
  },
);

test('no flower is called safe for pets and also given a pet warning', () => {
  expect(Object.keys(flowerFacts).filter((id) => flowerFacts[id]!.isPetSafe && flowerGuide[id]?.petWarning)).toEqual([]);
});
