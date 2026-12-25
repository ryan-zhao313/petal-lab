import { expect, test } from 'vitest';
import { catalog } from './catalog';
import { decodeGift, encodeGift } from './gift';
import { headPosition } from './geometry';
import { basin, ikebanaStyles } from './ikebana';
import { aimStem, stemDepthCm, tiltStem } from './placement';
import { scoreIkebana } from './scoreIkebana';
import type { Bouquet } from './types';

const PASS = 70;
const styleOf = (id: string) => ikebanaStyles.find((style) => style.id === id)!;
const grade = (bowl: Bouquet, styleId: string) => scoreIkebana(bowl, styleOf(styleId));
const partOf = (bowl: Bouquet, styleId: string, name: string) => grade(bowl, styleId).parts.find(({ part }) => part === name);

const bowlOf = (...stems: [stemId: string, cutLengthCm: number, tiltDeg: number][]): Bouquet => ({
  vaseId: basin.id,
  stems: stems.map(([stemId, cutLengthCm, tiltDeg]) => tiltStem({ stemId, cutLengthCm, tiltDeg, rimX: 0 }, tiltDeg, basin)),
});
const helpers: [string, number, number][] = [
  ['waxflower', 13, -10],
  ['waxflower', 12, 20],
];
const sogetsuBowl = bowlOf(['curly-willow', 54, -15], ['curly-willow', 41, -45], ['rose', 30, 75], ...helpers);
const oharaBowl = bowlOf(['pussy-willow', 36, 0], ['pussy-willow', 25, -45], ['rose', 18, 60], ...helpers);

test.each([
  ['sogetsu-upright', sogetsuBowl, 'ohara-upright'],
  ['ohara-upright', oharaBowl, 'sogetsu-upright'],
])('a bowl built for %s is perfect there and gets advice from the other school', (home, bowl, other) => {
  expect(grade(bowl, home)).toMatchObject({ total: 100, topTip: null });
  const elsewhere = grade(bowl, other);
  expect(elsewhere.total).toBeLessThan(PASS);
  expect(elsewhere.topTip).toContain(other.startsWith('ohara') ? 'Ohara would' : 'Sogetsu would');
});

test('Sogetsu accepts a third stem from a half to three quarters of the second', () => {
  const shorter = bowlOf(['curly-willow', 54, -15], ['curly-willow', 41, -45], ['rose', 21, 75]);
  expect(partOf(shorter, 'sogetsu-upright', 'length')!.score).toBe(1);
});

test('a stem resting on the rim costs marks at Sogetsu, and Ohara has no such rule', () => {
  const resting = bowlOf(['curly-willow', 54, 15], ['curly-willow', 41, 45], ['rose', 30, -75]);
  expect(partOf(resting, 'sogetsu-upright', 'rim')).toMatchObject({ score: 0.5, stems: [2] });
  expect(partOf(resting, 'ohara-upright', 'rim')).toBeUndefined();
});

test('the pins count as hidden only once short stems surround them', () => {
  const bare = { ...sogetsuBowl, stems: sogetsuBowl.stems.slice(0, 3) };
  expect(partOf(bare, 'sogetsu-upright', 'pins')).toMatchObject({ score: 0, tip: 'The pins still show. Add 2 short stems around the base, 20 cm or less.' });
});

test('every stem in a basin stands on the pins, wherever its tip is dragged', () => {
  const branch = catalog.stems.find(({ id }) => id === 'curly-willow')!;
  const start = sogetsuBowl.stems[0]!;
  for (const target of [
    { x: 25, y: 8 },
    { x: -30, y: 30 },
    { x: -7, y: 45 },
  ]) {
    const aimed = aimStem(start, branch, target, basin);
    const head = headPosition(aimed, stemDepthCm(basin));
    expect(head.x).toBeCloseTo(target.x, 0);
    expect(head.y).toBeCloseTo(target.y, 0);
    expect(aimed.rimX - stemDepthCm(basin) * Math.tan((aimed.tiltDeg * Math.PI) / 180)).toBeCloseTo(basin.pins!.x, 1);
  }
});

test('a bowl survives a gift link', () => {
  expect(decodeGift(encodeGift({ bouquet: sogetsuBowl, to: '', from: '', note: '' }))?.bouquet).toEqual(sogetsuBowl);
});
