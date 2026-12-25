import { arrangeDome } from './arrange';
import { expect, test } from 'vitest';
import { catalog } from './catalog';
import { scoreBouquet } from './scoreBouquet';
import type { Bouquet, PlacedStem } from './types';

const rubric = catalog.rubrics[0]!;
const put = (stemId: string, tiltDeg: number, cutLengthCm: number, lean?: 'cw' | 'ccw'): PlacedStem => ({
  stemId,
  rimX: tiltDeg / 20,
  tiltDeg,
  cutLengthCm,
  lean,
});

const pinkBouquet: Bouquet = {
  vaseId: 'classic-cylinder',
  stems: [
    put('rose', 0, 46),
    put('rose', -22, 42),
    put('rose', 22, 42),
    put('carnation', -10, 43),
    put('carnation', 10, 43),
    put('carnation', -34, 40),
    put('waxflower', 34, 40),
    put('waxflower', -48, 40),
    put('ruscus', 48, 40),
    put('ruscus', -50, 42),
  ],
};
const partOf = (bouquet: Bouquet, name: string) =>
  scoreBouquet(bouquet, catalog, rubric).parts.find(({ part }) => part === name);

test('a well-made vase bouquet passes', () => {
  expect(scoreBouquet(pinkBouquet, catalog, rubric).total).toBeGreaterThanOrEqual(85);
});

test('vase bouquets leave out the spiral and share its weight among the other parts', () => {
  const { parts } = scoreBouquet(pinkBouquet, catalog, rubric);
  expect(parts.map(({ part }) => part)).toEqual(['proportion', 'balance', 'color', 'silhouette']);
  expect(parts.reduce((sum, { weight }) => sum + weight, 0)).toBeCloseTo(100);
});

test('hand-tied bouquets are scored on the spiral', () => {
  const tied: Bouquet = { vaseId: null, stems: pinkBouquet.stems.map((s, i) => ({ ...s, lean: i < 3 ? 'ccw' : 'cw' })) };
  expect(partOf(tied, 'spiral')?.tip).toBe('3 of 10 stems lean the other way. Select a circled stem and press Flip, so they all spiral one way.');
});

test('the total is the weighted average of the parts', () => {
  const { total, parts } = scoreBouquet({ ...pinkBouquet, stems: pinkBouquet.stems.slice(0, 5) }, catalog, rubric);
  expect(total).toBe(Math.round(parts.reduce((sum, { score, weight }) => sum + score * weight, 0)));
});

test('a stem that is too tall gets a measured tip with the amount to trim', () => {
  const tall = { ...pinkBouquet, stems: [put('sunflower', 0, 65), ...pinkBouquet.stems.slice(1)] };
  expect(partOf(tall, 'proportion')?.tip).toBe(
    'Too tall for this vase. Trim the tallest stem by about 17 cm.',
  );
});

test('a missing role gets a tip that names it', () => {
  const noLeaves = { ...pinkBouquet, stems: pinkBouquet.stems.slice(0, 8) };
  expect(partOf(noLeaves, 'balance')?.tip).toBe('Next, add a few leaves. There are none yet.');
});

test.each(['rose', 'sunflower', 'gerbera', 'waxflower'])('a first %s asks for more, never for something to be taken out', (stemId) => {
  const tip = partOf({ vaseId: 'classic-cylinder', stems: [put(stemId, 0, 40)] }, 'balance')?.tip;
  expect(tip).toMatch(/^(Now add|Add one big flower)/);
});

test('a full vase gets a swap, because nothing more fits', () => {
  const full: Bouquet = { vaseId: 'bud-vase', stems: [put('rose', -8, 30), put('rose', 0, 32), put('rose', 8, 30)] };
  expect(partOf(full, 'balance')?.tip).toBe('The vase is full. Swap one or two big flowers for medium flowers.');
});

test('the top tip comes from the part that costs the most marks', () => {
  const { topTip, parts } = scoreBouquet({ ...pinkBouquet, stems: [put('rose', 0, 46)] }, catalog, rubric);
  expect(topTip).toBe(parts.find(({ part }) => part === 'balance')?.tip);
});

test('an empty bouquet scores 0 and says what to do', () => {
  expect(scoreBouquet({ vaseId: null, stems: [] }, catalog, rubric)).toEqual({
    total: 0,
    parts: [],
    topTip: 'Add your first stem.',
  });
});

test('a height that rounds to the target is not called too tall', () => {
  const stems = [put('rose', 0, 51.2), ...pinkBouquet.stems.slice(1)];
  const proportion = partOf({ ...pinkBouquet, stems }, 'proportion');
  expect(proportion?.score).toBeLessThan(1);
  expect(proportion?.tip).not.toContain('Too tall');
});

test('hidden blooms get a tip that counts them', () => {
  const stacked = { ...pinkBouquet, stems: [...pinkBouquet.stems, put('carnation', 0, 46), put('carnation', 1, 45)] };
  expect(partOf(stacked, 'silhouette')?.tip).toBe('2 blooms are hidden behind others. Lean them apart, or cut them to different heights.');
});

test('hand-tied tips talk about the handle, not a vase', () => {
  const tied: Bouquet = { vaseId: null, stems: [put('sunflower', 0, 65, 'cw')] };
  expect(partOf(tied, 'proportion')?.tip).toContain('Too tall for the handle');
});

/** A trimmed sunflower with one more on each side, and a leaf on each side of those. */
const framed = (flowerTilt: number, flowerCm: number, leafTilt: number, leafCm: number): Bouquet => ({
  vaseId: 'classic-cylinder',
  stems: [
    put('sunflower', 0, 42),
    ...[-flowerTilt, flowerTilt].map((tiltDeg) => put('sunflower', tiltDeg, flowerCm)),
    ...[-leafTilt, leafTilt].map((tiltDeg) => put('ruscus', tiltDeg, leafCm)),
  ],
});

test.each([
  ['leaves may reach wider than the flowers', framed(18, 40, 45, 50), null],
  ['leaves that reach very far are named', framed(18, 40, 55, 70), 'The leaves reach very far out. Lean them in, or trim them.'],
  ['flowers that spread too far are named', framed(50, 55, 20, 40), 'The flowers spread very wide. Lean the outer ones in.'],
])('%s', (_name, bouquet, tip) => {
  expect(partOf(bouquet, 'proportion')?.tip).toBe(tip);
});

test('pointing at Height lights up the flowers that spread too far, not the leaves', () => {
  expect(partOf(framed(50, 55, 60, 65), 'proportion')?.stems).toEqual([1, 2]);
});

test('two well-placed stems cannot pass yet', () => {
  const pair = arrangeDome('classic-cylinder', ['rose', 'ruscus']);
  const { total } = scoreBouquet(pair, catalog, catalog.rubrics[0]!);
  expect(total).toBeGreaterThan(0);
  expect(total).toBeLessThan(catalog.rubrics[0]!.passScore / 2);
});
