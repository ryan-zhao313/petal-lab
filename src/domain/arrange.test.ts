import { expect, test } from 'vitest';
import { addStem } from './arrange';
import { catalog } from './catalog';
import { placeHeads } from './geometry';
import type { PlacedStem } from './types';

test('a new flower never lands on the middle of another, even in a full vase', () => {
  const vase = catalog.vases.find(({ id }) => id === 'classic-cylinder')!;
  const kinds = catalog.stems.filter(({ role }) => role === 'focal' || role === 'secondary').slice(0, 16);
  const stems = kinds.reduce<PlacedStem[]>((all, stem) => [...all, addStem(all, stem, vase)], []);
  const heads = placeHeads(stems, catalog.stems, vase.heightCm);
  const gaps = heads.flatMap((a, i) =>
    heads.slice(i + 1).map((b) => Math.hypot(a.x - b.x, a.y - b.y) / Math.max(a.stem.headDiameterCm, b.stem.headDiameterCm)),
  );
  expect(Math.min(...gaps)).toBeGreaterThan(0.35);
});

test('the second big flower stands beside the first, not straight under it', () => {
  const vase = catalog.vases.find(({ id }) => id === 'classic-cylinder')!;
  const peony = catalog.stems.find(({ id }) => id === 'peony')!;
  const first = addStem([], peony, vase);
  expect(addStem([first], peony, vase).tiltDeg).not.toBe(first.tiltDeg);
});
