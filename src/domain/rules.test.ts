import { Ajv2020 } from 'ajv/dist/2020';
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import stemData from '../../data/stems.json';
import stemSchema from '../../data/stems.schema.json';
import { arrangeDome } from './arrange';
import { catalog } from './catalog';
import { isStepDone, lessons } from './lessons';
import { RULES } from './rules';
import { scoreBouquet } from './scoreBouquet';
import { SCORE_PARTS, STEM_ROLES, type Bouquet, type ScorePart, type StemRole } from './types';

const page = readFileSync('docs/floral-rules.md', 'utf8');
const tableRows = page
  .split('\n')
  .filter((line) => line.startsWith('| '))
  .map((line) =>
    line
      .split('|')
      .slice(1, -1)
      .map((cell) => cell.trim().replaceAll('`', '')),
  );
const written = Object.fromEntries(tableRows.map(([name, value]) => [name, value]));
const inWords = (value: number | readonly number[]) => (typeof value === 'number' ? `${value}` : value.join(' to '));

test('the rules page gives the same numbers as the scoring', () => {
  const { weights, passScore, states, ...tolerances } = RULES;
  const inCode = {
    ...Object.fromEntries(Object.entries(weights).map(([rule, weight]) => [rule, inWords(weight)])),
    ...Object.fromEntries(Object.entries(states).map(([state, from]) => [state, inWords(from)])),
    ...Object.fromEntries(
      Object.entries(tolerances).flatMap(([rule, numbers]) => Object.entries(numbers).map(([name, value]) => [`${rule}.${name}`, inWords(value as number)])),
    ),
  };
  expect(written).toMatchObject(inCode);
  expect(page).toContain(`passes at ${passScore} points`);
});

test('the stem file matches its schema and covers every job', () => {
  const validate = new Ajv2020().compile(stemSchema);
  validate(stemData);
  expect(validate.errors).toBeNull();
  expect(new Set(stemData.stems.map(({ role }) => role))).toEqual(new Set(STEM_ROLES));
});

test('lessons name only rules and stems that exist', () => {
  const stemIds = catalog.stems.map(({ id }) => id);
  for (const { steps, stemIds: offered } of lessons) {
    expect(steps.filter(({ rule }) => rule && rule !== 'height' && !SCORE_PARTS.includes(rule))).toEqual([]);
    expect(steps.flatMap(({ needs = {} }) => Object.keys(needs)).filter((id) => !offered.includes(id) && !STEM_ROLES.includes(id as StemRole))).toEqual([]);
    expect(offered.filter((id) => !stemIds.includes(id))).toEqual([]);
  }
});

const grade = (bouquet: Bouquet) => scoreBouquet(bouquet, catalog, catalog.rubrics[0]!);
const partOf = (bouquet: Bouquet, rule: ScorePart) => grade(bouquet).parts.find(({ part }) => part === rule)!;

test.each(lessons.map((lesson) => [lesson.id, lesson] as const))('%s is not passed by one flower, or by one of a kind packed in', (_id, lesson) => {
  const first = lesson.stemIds[0]!;
  for (const count of [1, lesson.vaseId === 'bud-vase' ? 3 : 9]) {
    const bouquet = arrangeDome(lesson.vaseId, Array<string>(count).fill(first));
    expect(lesson.steps.every((step) => isStepDone(step, bouquet, grade(bouquet)))).toBe(false);
  }
});

const mix = ['rose', 'rose', 'rose', 'carnation', 'carnation', 'waxflower', 'waxflower', 'carnation', 'ruscus', 'ruscus', 'silver-dollar-eucalyptus'];
const good = arrangeDome('classic-cylinder', mix);
const changed = (change: (stem: Bouquet['stems'][number], index: number) => object): Bouquet => ({
  ...good,
  stems: good.stems.map((stem, i) => ({ ...stem, ...change(stem, i) })),
});
/** Cuts each stem so its bloom stands `heightCm` above the rim. */
const levelAt = (heightCm: number) => changed(({ tiltDeg }) => ({ cutLengthCm: (heightCm + 20) / Math.cos((tiltDeg * Math.PI) / 180) }));

test.each<[string, ScorePart, Bouquet, string]>([
  ['Straight from the shop', 'proportion', changed(({ cutLengthCm }) => ({ cutLengthCm: cutLengthCm + 17 })), 'Trim the'],
  ['All stars', 'balance', arrangeDome('classic-cylinder', Array<string>(9).fill('rose')), 'add a few medium flowers'],
  [
    'One odd color',
    'color',
    arrangeDome('classic-cylinder', ['gerbera', 'gerbera', 'delphinium', 'goldenrod', 'snapdragon', 'anemone']),
    'pulls away from the other colors',
  ],
  ['Overcrowded', 'silhouette', changed(({ rimX, tiltDeg }) => ({ rimX: rimX / 4, tiltDeg: tiltDeg / 4 })), 'too crowded'],
  ['All one height', 'silhouette', levelAt(26), 'all stand level'],
  ['Lopsided', 'silhouette', changed(({ tiltDeg, rimX }) => ({ tiltDeg: Math.abs(tiltDeg), rimX: Math.abs(rimX) })), 'side is heavier'],
])('%s loses marks on the right rule, and the tip says why', (mistake, rule, bouquet, words) => {
  expect(tableRows.find(([name]) => name === mistake)?.[1]).toBe(rule);
  const { score, tip, stems } = partOf(bouquet, rule);
  expect(score).toBeLessThan(partOf(good, rule).score);
  expect(tip).toContain(words);
  expect(stems.length).toBeGreaterThan(0);
});

test('each rule points at stems that are in the bouquet', () => {
  for (const { stems } of grade(good).parts) {
    expect(stems.length).toBeGreaterThan(0);
    expect(stems.every((index) => index in good.stems)).toBe(true);
  }
});
