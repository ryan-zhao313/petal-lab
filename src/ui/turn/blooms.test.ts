import { expect, test } from 'vitest';
import { catalog } from '../../domain/catalog';
import { buildStemTop, has3dDrawing } from './blooms';

test.each(catalog.stems.map((stem) => [stem.id, stem] as const))('%s has a solid model close to its real width', (id, stem) => {
  expect(has3dDrawing(id)).toBe(true);
  const geometry = buildStemTop({ ...stem, headCount: 1 });
  geometry.computeBoundingBox();
  const { min, max } = geometry.boundingBox!;
  expect(Number.isFinite(min.y + max.y)).toBe(true);
  if (stem.role === 'greenery' || stem.headDiameterCm < 5) return;
  const width = Math.max(max.x - min.x, max.z - min.z);
  expect(width / stem.headDiameterCm).toBeGreaterThan(0.6);
  expect(width / stem.headDiameterCm).toBeLessThan(1.3);
});
