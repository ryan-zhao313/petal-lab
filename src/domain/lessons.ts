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
    id: 'opposites-attract',
    title: 'Opposites attract',
    goal: 'Use two opposite colors without a fight.',
    steps: [
      { text: 'Purple and yellow face each other on the color wheel, so each makes the other look brighter. Keep to just those two.', focus: 'color' },
      { text: 'Let one color lead and the other visit. One sunflower is enough next to several purple stems.', focus: 'balance' },
    ],
    stemIds: ['sunflower', 'tulip', 'snapdragon', 'carnation', 'statice', 'goldenrod', 'leatherleaf-fern', 'ruscus'],
    vaseId: 'classic-cylinder',
    packId: null,
  },
  {
    id: 'spring-jar',
    title: 'Spring in a jar',
    goal: 'Arrange short, soft-stemmed spring flowers.',
    steps: [
      { text: 'Spring stems are short and bend easily. A small jar holds them up. Trim to about one and a half times its height.', focus: 'proportion' },
      { text: 'Pack the stems close so they support each other, and spread them evenly to both sides.', focus: 'silhouette' },
      { text: 'Let one peony be the star, with ranunculus around it.', focus: 'balance' },
    ],
    stemIds: ['peony', 'ranunculus', 'tulip', 'anemone', 'waxflower', 'olive', 'ruscus'],
    vaseId: 'jam-jar',
    packId: null,
  },
  {
    id: 'spikes-and-rounds',
    title: 'Spikes and rounds',
    goal: 'Mix flower shapes so the eye keeps moving.',
    steps: [
      { text: 'A bouquet of only round flowers looks flat. Add snapdragons for height, with their tips highest.', focus: 'proportion' },
      { text: 'Fill between them with sunflowers low in the middle, and goldenrod in the gaps.', focus: 'balance' },
      { text: 'Lean the outer spikes outwards to draw the edge of a fan.', focus: 'silhouette' },
    ],
    stemIds: ['sunflower', 'snapdragon', 'chrysanthemum', 'goldenrod', 'olive', 'leatherleaf-fern'],
    vaseId: 'classic-cylinder',
    packId: null,
  },
  {
    id: 'one-color-three-sizes',
    title: 'One color, three sizes',
    goal: 'Make a single color look rich, not flat.',
    steps: [
      { text: 'Pick pink and stay there. Add roses, then the smaller carnations and spray roses in the same family.', focus: 'color' },
      { text: 'Now let size do the work: large blooms, medium blooms, then tiny waxflower. Finish with leaves.', focus: 'balance' },
    ],
    stemIds: ['rose', 'carnation', 'spray-rose', 'waxflower', 'ruscus', 'silver-dollar-eucalyptus'],
    vaseId: 'classic-cylinder',
    packId: null,
  },
  {
    id: 'let-the-leaves-work',
    title: 'Let the leaves work',
    goal: 'Get a full bouquet from only a few flowers.',
    steps: [
      { text: 'Begin with leaves, not flowers. Fan them out to both sides to draw the shape first.', focus: 'silhouette' },
      { text: 'Drop a few flowers into the gaps. Leaves cost less than blooms, and they make each bloom stand out.', focus: 'balance' },
    ],
    stemIds: ['gerbera', 'carnation', 'babys-breath', 'ruscus', 'salal', 'leatherleaf-fern', 'silver-dollar-eucalyptus'],
    vaseId: 'classic-cylinder',
    packId: null,
  },
  {
    id: 'meadow-jar',
    title: 'A meadow in a jar',
    goal: 'Make a bouquet look picked, not placed.',
    steps: [
      { text: 'Meadows are airy, so use thin stems and small flowers. Keep every bloom in its own patch of air.', focus: 'silhouette' },
      { text: 'Loose does not mean tall. Trim until the flowers sit about one and a half times the height of the jar.', focus: 'proportion' },
      { text: 'Give the eye one place to rest. A single sunflower is enough.', focus: 'balance' },
    ],
    stemIds: ['sunflower', 'chrysanthemum', 'goldenrod', 'babys-breath', 'olive', 'leatherleaf-fern'],
    vaseId: 'jam-jar',
    packId: null,
  },
  {
    id: 'evening-blues',
    title: 'Evening blues',
    goal: 'Use cool colors without losing them in the shadows.',
    steps: [
      { text: 'Blue and purple are neighbours, so they blend softly. Keep the whole bowl on that side of the wheel.', focus: 'color' },
      { text: 'Cool colors fade in dim light. Add white filler and pale leaves so the shape still shows.', focus: 'balance' },
      { text: 'Keep it low and wide, with the hydrangea near the middle.', focus: 'proportion' },
    ],
    stemIds: ['hydrangea', 'anemone', 'lavender', 'thistle', 'statice', 'babys-breath', 'silver-dollar-eucalyptus', 'olive'],
    vaseId: 'low-bowl',
    packId: null,
  },
  {
    id: 'winter-greens',
    title: 'Winter greens',
    goal: 'Make a festive bouquet from very few flowers and a lot of texture.',
    steps: [
      { text: 'Start with fir and leaves, fanned out to both sides. Winter greens are cheap and last for weeks.', focus: 'silhouette' },
      { text: 'Add one amaryllis as the star, with white chrysanthemums around it. Berries fill the last gaps and repeat the red.', focus: 'balance' },
    ],
    stemIds: ['amaryllis', 'chrysanthemum', 'hypericum', 'babys-breath', 'noble-fir', 'salal'],
    vaseId: 'classic-cylinder',
    packId: null,
  },
  {
    id: 'tall-and-slim',
    title: 'Tall and slim',
    goal: 'Use long spikes without making the vase look top-heavy.',
    steps: [
      { text: 'Delphiniums come very long. Cut them hard, until the tips stand about one and a half times the height of the vase.', focus: 'proportion' },
      { text: 'Put one round hydrangea low in the middle. Tall flowers need something heavy at their feet.', focus: 'balance' },
      { text: 'Keep the spikes apart, like fingers on an open hand.', focus: 'silhouette' },
    ],
    stemIds: ['hydrangea', 'delphinium', 'lisianthus', 'babys-breath', 'silver-dollar-eucalyptus', 'olive'],
    vaseId: 'classic-cylinder',
    packId: null,
  },
  {
    id: 'one-bright-note',
    title: 'One bright note',
    goal: 'Make a small amount of color count.',
    steps: [
      { text: 'Fill the vase with white flowers and leaves first. White is a rest for the eye.', focus: 'silhouette' },
      { text: 'Now add one color, and only one. A little of it against white looks brighter than a whole vase of it.', focus: 'color' },
      { text: 'Check the jobs. Even a white bouquet needs stars, support, filler and leaves.', focus: 'balance' },
    ],
    stemIds: ['gerbera', 'chrysanthemum', 'babys-breath', 'dahlia', 'ruscus', 'leatherleaf-fern'],
    vaseId: 'classic-cylinder',
    packId: null,
  },
  {
    id: 'three-of-a-kind',
    title: 'Three colors at once',
    goal: 'Use three colors that sit evenly around the wheel.',
    steps: [
      { text: 'Red, yellow and blue sit about the same distance apart on the wheel. That is why they feel lively and still belong together.', focus: 'color' },
      { text: 'Let the red amaryllis lead. Keep yellow and blue to slim, small flowers, and let white and leaves calm things down.', focus: 'balance' },
    ],
    stemIds: ['amaryllis', 'goldenrod', 'delphinium', 'babys-breath', 'ruscus', 'olive'],
    vaseId: 'classic-cylinder',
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
  {
    id: 'autumn-gift-wrap',
    title: 'An autumn gift',
    goal: 'Hand-tie a rich, dark bouquet that travels well.',
    steps: [
      { text: 'Hold one dahlia upright in the middle. It is the heart of the bouquet.', focus: 'proportion' },
      { text: 'Add pinks and leaves around it, turning the bunch a little with every stem.', focus: 'balance' },
      { text: 'Flip any circled stem so the spiral stays open. Crossed stems snap when you tie the ribbon.', focus: 'spiral' },
    ],
    stemIds: ['dahlia', 'rose', 'carnation', 'spray-rose', 'waxflower', 'salal', 'olive'],
    vaseId: null,
    packId: 'gift-recipes',
  },
  {
    id: 'calm-in-white',
    title: 'Calm in white',
    goal: 'Make a quiet bouquet for a hard week.',
    steps: [
      { text: 'White goes with everything, so color is the easy part. Shape matters more, because there is nothing to hide behind.', focus: 'silhouette' },
      { text: 'Use a few pale roses as the stars, with white chrysanthemums around them.', focus: 'balance' },
      { text: 'Keep it a little lower than usual. Quiet bouquets sit close to the vase.', focus: 'proportion' },
    ],
    stemIds: ['rose', 'spray-rose', 'chrysanthemum', 'babys-breath', 'silver-dollar-eucalyptus', 'olive'],
    vaseId: 'classic-cylinder',
    packId: 'gift-recipes',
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
