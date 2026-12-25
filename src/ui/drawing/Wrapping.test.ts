import { expect, test } from 'vitest';
import { catalog } from '../../domain/catalog';
import { wrapAround } from './Wrapping';

const headAt = (stemId: string, x: number, y: number) => ({ stem: catalog.stems.find(({ id }) => id === stemId)!, x, y });

test('the paper reaches past the widest bloom on each side, and only as far as that side needs', () => {
  const { left, right } = wrapAround([headAt('hydrangea', -14, 18), headAt('rose', 6, 22)]);
  expect(left.reach).toBeGreaterThan(14 + headAt('hydrangea', 0, 0).stem.headDiameterCm / 2);
  expect(right.reach).toBeLessThan(left.reach);
});

test('a low bloom lowers the flap on its own side', () => {
  const { left, right } = wrapAround([headAt('peony', -12, 9), headAt('rose', 10, 24)]);
  expect(left.corner).toBeLessThan(right.corner);
});

test('a bigger bunch gets a bigger bow, within reason', () => {
  const small = wrapAround([headAt('rose', 0, 20)]);
  const large = wrapAround([headAt('hydrangea', -40, 20), headAt('hydrangea', 40, 20)]);
  expect(small.bowScale).toBeLessThan(large.bowScale);
  expect(large.bowScale).toBeLessThanOrEqual(1.2);
});
