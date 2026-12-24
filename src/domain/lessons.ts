import type { ScorePart, ScoreReport } from './types';

/** A step is done when its part of the score reaches this, from 0 to 1. */
const STEP_DONE_AT = 0.85;

export interface Lesson {
  id: string;
  title: string;
  /** What the player will be able to do afterwards. */
  goal: string;
  steps: readonly { text: string; focus: ScorePart }[];
  stemIds: readonly string[];
  /** Null means hand-tied. */
  vaseId: string | null;
  /** Null means free. */
  packId: string | null;
}

export const lessons: readonly Lesson[] = [
  {
    id: 'right-height',
    title: 'Cut to the right height',
    goal: 'Know how long to cut stems for any vase.',
    steps: [
      { text: 'Shop flowers come much too long. Add a rose, then trim it until the bouquet is about one and a half times the height of the vase.', focus: 'proportion' },
      { text: 'Add carnations, filler and leaves around it, each a little shorter towards the edge.', focus: 'balance' },
    ],
    stemIds: ['rose', 'carnation', 'babys-breath', 'ruscus'],
    vaseId: 'classic-cylinder',
    packId: null,
  },
  {
    id: 'every-stem-has-a-job',
    title: 'Every stem has a job',
    goal: 'Mix star flowers, supporting flowers, filler and leaves.',
    steps: [
      { text: 'Start with two or three gerberas, trimmed to suit the vase. They are the stars, so they should take up about a third of the bouquet.', focus: 'proportion' },
      { text: 'Support them with smaller flowers, then fill the gaps with filler and leaves. Watch Balance rise as each job is filled.', focus: 'balance' },
    ],
    stemIds: ['gerbera', 'spray-rose', 'carnation', 'babys-breath', 'leatherleaf-fern', 'silver-dollar-eucalyptus'],
    vaseId: 'classic-cylinder',
    packId: null,
  },
  {
    id: 'color-neighbours',
    title: 'Colors that sit together',
    goal: 'Build a calm bouquet from neighbouring colors.',
    steps: [
      { text: 'Yellow, orange and peach are neighbours on the color wheel, so they always look settled together. Choose flowers from one side of the wheel.', focus: 'color' },
      { text: 'One flower here does not belong. If Color drops, swap it out. Finish with leaves and white filler, which go with everything.', focus: 'balance' },
    ],
    stemIds: ['sunflower', 'lily', 'spray-rose', 'statice', 'babys-breath', 'ruscus', 'leatherleaf-fern'],
    vaseId: 'classic-cylinder',
    packId: null,
  },
  {
    id: 'round-and-even',
    title: 'A round, even shape',
    goal: 'Balance left and right without making both sides match exactly.',
    steps: [
      { text: 'Place stems in a fan, from one side to the other. Each bloom should fill its own space.', focus: 'silhouette' },
      { text: 'A low bowl suits a wide, low shape. Keep the tallest bloom close to the height of the bowl.', focus: 'proportion' },
    ],
    stemIds: ['alstroemeria', 'rose', 'carnation', 'waxflower', 'silver-dollar-eucalyptus', 'ruscus'],
    vaseId: 'low-bowl',
    packId: null,
  },
  {
    id: 'spiral-hand-tie',
    title: 'The spiral hand-tie',
    goal: 'Hold a bouquet so the stems spiral and it stands on its own.',
    steps: [
      { text: 'Build a mix of flowers, filler and leaves. The stems start criss-crossed, the way most people hold them.', focus: 'balance' },
      { text: 'Select each circled stem and press Flip. When every stem leans the same way, the bundle twists into a neat spiral.', focus: 'spiral' },
    ],
    stemIds: ['waxflower', 'rose', 'carnation', 'ruscus', 'silver-dollar-eucalyptus'],
    vaseId: null,
    packId: null,
  },
  {
    id: 'low-and-lush',
    title: 'Low and lush',
    goal: 'Make a centrepiece that guests can see over.',
    steps: [
      { text: 'Start with one hydrangea in the middle of the bowl. It does the work of five smaller flowers.', focus: 'proportion' },
      { text: 'Tuck in small flowers and leaves around it until no single part takes over.', focus: 'balance' },
      { text: 'Turn the bowl in your mind. A table sees every side, so keep left and right even.', focus: 'silhouette' },
    ],
    stemIds: ['hydrangea', 'spray-rose', 'alstroemeria', 'statice', 'waxflower', 'silver-dollar-eucalyptus', 'leatherleaf-fern'],
    vaseId: 'low-bowl',
    packId: 'table-workshop',
  },
  {
    id: 'jam-jar-row',
    title: 'A row of jam jars',
    goal: 'Dress a long table with small, cheap arrangements.',
    steps: [
      { text: 'Keep each jar small. Trim everything to about one and a half times the height of the jar.', focus: 'proportion' },
      { text: 'Use one harmony for the whole row, so the jars read as a set.', focus: 'color' },
      { text: 'Even a tiny jar needs stars, support, filler and leaves.', focus: 'balance' },
    ],
    stemIds: ['rose', 'gerbera', 'tulip', 'spray-rose', 'carnation', 'babys-breath', 'waxflower', 'ruscus', 'silver-dollar-eucalyptus'],
    vaseId: 'jam-jar',
    packId: 'table-workshop',
  },
];

const MS_PER_DAY = 86_400_000;

/** Everyone gets the same free lesson on the same UTC date. */
export function lessonForDate(date: Date): Lesson {
  const free = lessons.filter(({ packId }) => packId === null);
  return free[Math.floor(date.getTime() / MS_PER_DAY) % free.length]!;
}

export const isStepDone = (step: Lesson['steps'][number], report: ScoreReport) =>
  report.parts.some(({ part, score }) => part === step.focus && score >= STEP_DONE_AT);

export const isLessonPassed = (lesson: Lesson, report: ScoreReport, passScore: number) =>
  report.total >= passScore && lesson.steps.every((step) => isStepDone(step, report));
