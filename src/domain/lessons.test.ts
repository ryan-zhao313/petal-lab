import { expect, test } from 'vitest';
import { arrangeDome } from './arrange';
import { catalog } from './catalog';
import { visualMass } from './geometry';
import { ikebanaStyles } from './ikebana';
import { countExtras, countNeeds, isStepDone, lessons, levels, nextStop, type Lesson } from './lessons';
import { tiltStem } from './placement';
import { scoreBouquet } from './scoreBouquet';

test('every free lesson and every ikebana shape is on the path once', () => {
  const free = lessons.filter(({ packId }) => packId === null).map(({ id }) => id);
  expect(levels.flatMap(({ ids }) => ids).sort()).toEqual([...free, ...ikebanaStyles.map(({ id }) => id)].sort());
});

test('the path carries on into ikebana, then back to anything skipped', () => {
  const path = levels.flatMap(({ ids }) => ids);
  expect(nextStop(new Set())?.id).toBe('right-height');
  expect(nextStop(new Set(), 'three-stems-only')?.href).toBe('#/ikebana/sogetsu-upright');
  expect(nextStop(new Set(path.filter((id) => id !== 'opposites-attract')), 'ohara-upright')?.id).toBe('opposites-attract');
  expect(nextStop(new Set(path))).toBeUndefined();
});

test('a step with a limit is done only once the extra stems are out', () => {
  const isDone = (stemIds: string[]) => {
    const bouquet = arrangeDome('classic-cylinder', stemIds);
    return isStepDone({ title: '', text: '', atMost: { greenery: 1 } }, bouquet, scoreBouquet(bouquet, catalog, catalog.rubrics[0]!));
  };
  expect(isDone(['rose', 'ruscus', 'salal'])).toBe(false);
  expect(isDone(['rose', 'ruscus'])).toBe(true);
});

test('lesson ids are unique', () => {
  expect(new Set(lessons.map(({ id }) => id)).size).toBe(lessons.length);
});

/** Gathers exactly the stems a lesson has asked for by each step, and takes out only what it says. */
function stemsByStep({ steps, stemIds, start = [] }: Lesson) {
  const chosen: string[] = [...start];
  const matches = (stemId: string, id: string) => id === 'any' || stemId === id || catalog.stems.find((stem) => stem.id === stemId)!.role === id;
  const bouquet = () => ({ vaseId: null, stems: chosen.map((stemId) => ({ stemId, rimX: 0, tiltDeg: 0, cutLengthCm: 40 })) });
  return steps.map((step) => {
    for (const { id, extra } of countExtras(step, bouquet())) {
      for (let i = 0; i < extra; i++) chosen.splice(chosen.findLastIndex((stemId) => matches(stemId, id)), 1);
    }
    for (const { id, count, wanted } of countNeeds(step, bouquet())) {
      const options = stemIds.filter((stemId) => matches(stemId, id));
      for (let i = count; i < wanted; i++) chosen.push(options[i % options.length]!);
    }
    return { step, ids: [...chosen] };
  });
}

/** The heaviest bloom in the middle and the rest leaning out evenly to both sides, as a player would fan them. */
function fanOut(vaseId: string | null, ids: readonly string[]) {
  const bouquet = arrangeDome(vaseId, ids);
  const vase = catalog.vases.find(({ id }) => id === vaseId) ?? null;
  const stemOf = (stemId: string) => catalog.stems.find(({ id }) => id === stemId)!;
  const byMass = bouquet.stems.toSorted((a, b) => visualMass(stemOf(b.stemId)) - visualMass(stemOf(a.stemId)));
  const gap = 104 / (byMass.length - 1);
  return { vaseId, stems: byMass.map((placed, i) => tiltStem(placed, Math.ceil(i / 2) * gap * (i % 2 ? -1 : 1), vase)) };
}

test.each(lessons.map((lesson) => [lesson.id, lesson] as const))('%s: doing what each step says earns its check, and then the pass', (_id, lesson) => {
  const rubric = catalog.rubrics[0]!;
  const steps = stemsByStep(lesson);
  const done = steps.map(({ step, ids }) =>
    [arrangeDome(lesson.vaseId, ids), fanOut(lesson.vaseId, ids)].some((bouquet) => isStepDone(step, bouquet, scoreBouquet(bouquet, catalog, rubric))),
  );
  expect(done).toEqual(steps.map(() => true));
  expect(scoreBouquet(arrangeDome(lesson.vaseId, steps.at(-1)!.ids), catalog, rubric).total).toBeGreaterThanOrEqual(rubric.passScore);
});
