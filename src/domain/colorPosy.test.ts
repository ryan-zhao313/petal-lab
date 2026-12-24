import { expect, test } from 'vitest';
import { hueName, pickPosy } from './colorPosy';
import { HARMONIES, missBy } from './scoreColor';

test('every flower in the posy fits its plan, all the way around the wheel', () => {
  for (const plan of HARMONIES) {
    const standIn = plan.name === 'complementary' || plan.name === 'triadic' ? 48 : 0;
    for (let base = 0; base < 360; base += 5) {
      const posy = pickPosy(plan.name, base);
      expect(posy).toHaveLength(7);
      expect(posy.filter(({ hue, isNeutral }) => !isNeutral && missBy(hue, base, plan) > standIn)).toEqual([]);
    }
  }
});

test('every flower changes on the way around, and white appears only where a color has no flower', () => {
  const around = Array.from({ length: 24 }, (_, i) => pickPosy('analogous', i * 15).map(({ key }) => key));
  for (let place = 0; place < 7; place++) expect(new Set(around.map((keys) => keys[place])).size).toBeGreaterThan(6);
  expect(pickPosy('analogous', 20).filter(({ isNeutral }) => isNeutral)).toEqual([]);
});

test('one color leads when a plan has several', () => {
  const names = pickPosy('triadic', 20).map(({ hue }) => hueName(hue));
  expect(names.filter((name) => name === 'Red' || name === 'Pink')).toHaveLength(4);
});

test('opposites always show both colors, spread evenly around the bunch', () => {
  for (let base = 0; base < 360; base += 5) {
    const [middle, ...around] = pickPosy('complementary', base);
    const isLead = ({ hue }: { hue: number }) => missBy(hue, base, { centres: [0], reach: 90 }) === 0;
    expect([middle!, ...around].some(({ isNeutral }) => isNeutral)).toBe(false);
    expect(around.map(isLead)).toEqual([true, false, true, true, false, true]);
    expect(around.slice(0, 3)).toEqual(around.slice(3));
  }
});
