import lessonData from '../../data/lessons.json';
import { arrangeDome } from './arrange';
import { catalog } from './catalog';
import { placeHeads } from './geometry';
import { ikebanaStyles } from './ikebana';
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
  /** The most of a stem, of a role, or of `any` stem that may be left. For lessons that take stems away. */
  atMost?: Readonly<Record<string, number>>;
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
  /** Stems already in the vase when the lesson opens. */
  start?: readonly string[];
  /** Null means hand-tied. */
  vaseId: string | null;
}

export const lessons = lessonData.lessons as readonly Lesson[];

export const startOf = ({ vaseId, start = [] }: Lesson): Bouquet => arrangeDome(vaseId, start);

interface Level {
  title: string;
  /** What the player can do after it. */
  promise: string;
  /** Lessons and ikebana shapes, in order. */
  ids: readonly string[];
}

/** The learning path. Each level uses what the one before it taught. */
export const levels: readonly Level[] = [
  { title: 'First bouquets', promise: 'Make a bunch from the shop look good in a vase.', ids: ['right-height', 'every-stem-has-a-job', 'round-and-even', 'spiral-hand-tie'] },
  { title: 'Color', promise: 'Choose flowers that look like they belong together.', ids: ['color-neighbours', 'one-color-three-sizes', 'opposites-attract', 'one-bright-note'] },
  { title: 'Shape and line', promise: 'Use tall stems and leaves to give a bouquet its shape.', ids: ['let-the-leaves-work', 'spikes-and-rounds', 'tall-and-slim', 'winter-greens'] },
  { title: 'Occasions', promise: 'Make something for a table, a gift or a hard week.', ids: ['low-and-lush', 'jam-jar-row', 'autumn-gift-wrap', 'calm-in-white'] },
  { title: 'Less is more', promise: 'Make a bouquet with fewer flowers.', ids: ['spring-jar', 'take-some-away', 'three-stems-only'] },
  { title: 'Ikebana', promise: 'Build with three lines and open space.', ids: ikebanaStyles.map(({ id }) => id) },
];

/** One stop on the path, with what its tile and links need. */
export function pathStop(id: string) {
  const lesson = lessons.find((item) => item.id === id);
  if (lesson) return { id, title: lesson.title, goal: lesson.goal, firstStep: lesson.steps[0]!.title.toLowerCase(), stemIds: lesson.stemIds, href: `#/lessons/${id}` };
  const style = ikebanaStyles.find((item) => item.id === id)!;
  return { id, title: style.name, goal: style.goal, firstStep: undefined, stemIds: style.stems.map(({ stemId }) => stemId), href: `#/ikebana/${id}` };
}
export type PathStop = ReturnType<typeof pathStop>;

/** The first stop after `id` that has not been passed, or from the beginning of the path when there is no `id`. */
export function nextStop(passed: ReadonlySet<string>, id?: string): PathStop | undefined {
  const path = levels.flatMap(({ ids }) => ids);
  const start = id ? path.indexOf(id) + 1 : 0;
  const nextId = [...path.slice(start), ...path.slice(0, start)].find((other) => other !== id && !passed.has(other));
  return nextId === undefined ? undefined : pathStop(nextId);
}

const countOf = (id: string, { stems }: Bouquet) =>
  id === 'any' ? stems.length : stems.filter(({ stemId }) => stemId === id || catalog.stems.find((stem) => stem.id === stemId)?.role === id).length;

/** Each thing a step asks for, with how many are in the bouquet so far. */
export const countNeeds = ({ needs = {} }: LessonStep, bouquet: Bouquet) =>
  Object.entries(needs).map(([id, wanted]) => ({ id: id as StemRole | (string & {}), wanted, count: countOf(id, bouquet) }));

/** Each thing a step wants taken out, with how many are still too many. */
export const countExtras = ({ atMost = {} }: LessonStep, bouquet: Bouquet) =>
  Object.entries(atMost).map(([id, most]) => ({ id: id as StemRole | (string & {}), extra: Math.max(0, countOf(id, bouquet) - most) }));

export const hasRightStems = (step: LessonStep, bouquet: Bouquet) =>
  countNeeds(step, bouquet).every(({ count, wanted }) => count >= wanted) && countExtras(step, bouquet).every(({ extra }) => extra === 0);

/** Rounds like the coach's tip does, so the two never disagree. */
function isHeightRight(bouquet: Bouquet): boolean {
  const vase = catalog.vases.find(({ id }) => id === bouquet.vaseId) ?? null;
  const { heightCm, idealHeightRatio, idealWidthRatio } = vase ?? HAND_TIED_HANDLE;
  const heads = placeHeads(bouquet.stems, catalog.stems, stemDepthCm(vase));
  const ratio = Number(scoreProportion(heads, heightCm, idealHeightRatio, idealWidthRatio).heightRatio.toFixed(1));
  return ratio >= idealHeightRatio[0] && ratio <= idealHeightRatio[1];
}

export function isStepDone(step: LessonStep, bouquet: Bouquet, report: ScoreReport): boolean {
  if (!hasRightStems(step, bouquet)) return false;
  if (!step.rule) return true;
  if (step.rule === 'height') return isHeightRight(bouquet);
  return report.parts.some(({ part, score }) => part === step.rule && ruleState(score) === 'pass');
}

/** The coach's tip for the rule this step is about. */
export const tipForStep = ({ rule }: LessonStep, report: ScoreReport) =>
  report.parts.find(({ part }) => part === (rule === 'height' ? 'proportion' : rule))?.tip ?? null;
