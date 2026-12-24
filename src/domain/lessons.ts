import lessonData from '../../data/lessons.json';
import { catalog } from './catalog';
import { placeHeads } from './geometry';
import { ruleState } from './rules';
import { stemDepthCm } from './placement';
import { HAND_TIED_HANDLE } from './scoreBouquet';
import { scoreProportion } from './scoreProportion';
import type { Bouquet, ScorePart, ScoreReport, StemRole } from './types';

export interface LessonStep {
  /** What to do, in a few words. */
  title: string;
  /** Why it helps. */
  text: string;
  /** How many of a stem, or of any stem with that role, the bouquet needs by now. */
  needs?: Readonly<Record<string, number>>;
  /** What has to be good before the step is done. `height` looks at height alone, because a first flower is never wide enough for `proportion`. */
  rule?: ScorePart | 'height';
}

export interface Lesson {
  id: string;
  title: string;
  /** What the player will be able to do afterwards. */
  goal: string;
  steps: readonly LessonStep[];
  stemIds: readonly string[];
  /** Null means hand-tied. */
  vaseId: string | null;
  /** Null means free. */
  packId: string | null;
}

export const lessons = lessonData.lessons as readonly Lesson[];

/** The free lessons, sorted into short groups. */
export const lessonGroups: readonly { title: string; lessonIds: readonly string[] }[] = [
  { title: 'First steps', lessonIds: ['right-height', 'every-stem-has-a-job', 'round-and-even', 'spiral-hand-tie'] },
  { title: 'Playing with color', lessonIds: ['color-neighbours', 'opposites-attract', 'one-color-three-sizes', 'three-of-a-kind', 'one-bright-note', 'evening-blues'] },
  { title: 'Shape and line', lessonIds: ['spikes-and-rounds', 'tall-and-slim', 'let-the-leaves-work'] },
  { title: 'Through the year', lessonIds: ['spring-jar', 'meadow-jar', 'winter-greens'] },
];

const MS_PER_DAY = 86_400_000;

/** Everyone gets the same free lesson on the same UTC date. */
export function lessonForDate(date: Date): Lesson {
  const free = lessons.filter(({ packId }) => packId === null);
  return free[Math.floor(date.getTime() / MS_PER_DAY) % free.length]!;
}

/** Each thing a step asks for, with how many are in the bouquet so far. */
export function countNeeds({ needs = {} }: LessonStep, { stems }: Bouquet) {
  const roleOf = (stemId: string) => catalog.stems.find(({ id }) => id === stemId)?.role;
  return Object.entries(needs).map(([id, wanted]) => ({
    id: id as StemRole | (string & {}),
    wanted,
    count: stems.filter(({ stemId }) => stemId === id || roleOf(stemId) === id).length,
  }));
}

/** Rounds like the coach's tip does, so the two never disagree. */
function isHeightRight(bouquet: Bouquet): boolean {
  const vase = catalog.vases.find(({ id }) => id === bouquet.vaseId) ?? null;
  const { heightCm, idealHeightRatio, idealWidthRatio } = vase ?? HAND_TIED_HANDLE;
  const heads = placeHeads(bouquet.stems, catalog.stems, stemDepthCm(vase));
  const ratio = Number(scoreProportion(heads, heightCm, idealHeightRatio, idealWidthRatio).heightRatio.toFixed(1));
  return ratio >= idealHeightRatio[0] && ratio <= idealHeightRatio[1];
}

export function isStepDone(step: LessonStep, bouquet: Bouquet, report: ScoreReport): boolean {
  if (countNeeds(step, bouquet).some(({ count, wanted }) => count < wanted)) return false;
  if (!step.rule) return true;
  if (step.rule === 'height') return isHeightRight(bouquet);
  return report.parts.some(({ part, score }) => part === step.rule && ruleState(score) === 'pass');
}

/** The coach's tip for the rule this step is about. */
export const tipForStep = ({ rule }: LessonStep, report: ScoreReport) =>
  report.parts.find(({ part }) => part === (rule === 'height' ? 'proportion' : rule))?.tip ?? null;

/** The next free lesson after this one that has not been passed. */
export function nextLesson(id: string, passed: ReadonlySet<string>): Lesson | undefined {
  const order = lessonGroups.flatMap(({ lessonIds }) => lessonIds);
  const start = order.indexOf(id) + 1;
  const nextId = [...order.slice(start), ...order.slice(0, start)].find((other) => other !== id && !passed.has(other));
  return lessons.find((lesson) => lesson.id === nextId);
}
