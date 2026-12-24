import { expect, test } from 'vitest';
import { arrangeDome } from './arrange';
import { catalog } from './catalog';
import { visualMass } from './geometry';
import { countNeeds, isStepDone, lessonForDate, lessonGroups, lessons, type Lesson } from './lessons';
import { tiltStem } from './placement';
import { scoreBouquet } from './scoreBouquet';

test('everyone gets the same lesson all day, in UTC', () => {
  const morning = lessonForDate(new Date('2026-12-24T00:00:00Z'));
  expect(lessonForDate(new Date('2026-12-24T23:59:59Z'))).toBe(morning);
  expect(lessonForDate(new Date('2026-12-25T00:00:00Z'))).not.toBe(morning);
});

test('the daily lesson is always a free one', () => {
  const month = Array.from({ length: 31 }, (_, i) => lessonForDate(new Date(Date.UTC(2027, 0, i + 1))));
  expect(month.every(({ packId }) => packId === null)).toBe(true);
});

test('every free lesson is in one group', () => {
  const grouped = lessonGroups.flatMap(({ lessonIds }) => lessonIds);
  expect([...grouped].sort()).toEqual(lessons.filter(({ packId }) => packId === null).map(({ id }) => id).sort());
});

test('lesson ids are unique', () => {
  expect(new Set(lessons.map(({ id }) => id)).size).toBe(lessons.length);
});

/** Gathers exactly the stems a lesson has asked for by each step, and nothing more. */
function stemsByStep({ steps, stemIds }: Lesson) {
  const chosen: string[] = [];
  return steps.map((step) => {
    for (const { id, count, wanted } of countNeeds(step, { vaseId: null, stems: chosen.map((stemId) => ({ stemId, rimX: 0, tiltDeg: 0, cutLengthCm: 40 })) })) {
      const options = stemIds.filter((stemId) => stemId === id || catalog.stems.find((stem) => stem.id === stemId)!.role === id);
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
