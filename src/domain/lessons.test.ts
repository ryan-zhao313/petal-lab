import { expect, test } from 'vitest';
import { arrangeDome } from './arrange';
import { catalog } from './catalog';
import { isLessonPassed, lessonForDate, lessonGroups, lessons } from './lessons';
import { scoreBouquet } from './scoreBouquet';
import { findPassingBouquet } from './testSolver';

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

test.each(lessons.map((lesson) => [lesson.id, lesson] as const))('%s can be passed with the stems it offers', (_id, lesson) => {
  const limits = Object.fromEntries(lesson.stemIds.map((id) => [id, 6]));
  const isDone = (report: Parameters<typeof isLessonPassed>[1]) => isLessonPassed(lesson, report, catalog.rubrics[0]!.passScore);
  expect(findPassingBouquet(limits, lesson.vaseId, isDone)).not.toBeNull();
});

test('the three-color lesson can be passed with all three colors in the vase', () => {
  const lesson = lessons.find(({ id }) => id === 'three-of-a-kind')!;
  const mix = ['amaryllis', 'goldenrod', 'goldenrod', 'delphinium', 'delphinium', 'babys-breath', 'ruscus', 'ruscus', 'olive'];
  expect(mix.filter((id) => !lesson.stemIds.includes(id))).toEqual([]);
  expect(isLessonPassed(lesson, scoreBouquet(arrangeDome(lesson.vaseId, mix), catalog, catalog.rubrics[0]!), 70)).toBe(true);
});
