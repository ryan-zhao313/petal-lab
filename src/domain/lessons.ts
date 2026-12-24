import lessonData from '../../data/lessons.json';
import { ruleState } from './rules';
import type { ScorePart, ScoreReport } from './types';

export interface Lesson {
  id: string;
  title: string;
  /** What the player will be able to do afterwards. */
  goal: string;
  steps: readonly { text: string; rule: ScorePart }[];
  stemIds: readonly string[];
  /** Null means hand-tied. */
  vaseId: string | null;
  /** Null means free. */
  packId: string | null;
}

export const lessons = lessonData.lessons as readonly Lesson[];

const MS_PER_DAY = 86_400_000;

/** Everyone gets the same free lesson on the same UTC date. */
export function lessonForDate(date: Date): Lesson {
  const free = lessons.filter(({ packId }) => packId === null);
  return free[Math.floor(date.getTime() / MS_PER_DAY) % free.length]!;
}

export const isStepDone = (step: Lesson['steps'][number], report: ScoreReport) =>
  report.parts.some(({ part, score }) => part === step.rule && ruleState(score) === 'pass');

export const isLessonPassed = (lesson: Lesson, report: ScoreReport, passScore: number) =>
  report.total >= passScore && lesson.steps.every((step) => isStepDone(step, report));
