import { arrangeAt, arrangeDome, BY_HAND } from './arrange';
import { basin, ikebanaStyles, measure, SIDES } from './ikebana';
import { lessons } from './lessons';
import { tiltStem } from './placement';
import type { Bouquet } from './types';

const times = (count: number, stemId: string) => Array<string>(count).fill(stemId);

/** A finished bouquet for each lesson, made only from the stems it hands out. */
const LESSON_STEMS: Record<string, readonly string[]> = {
  'right-height': ['rose', ...times(4, 'carnation'), ...times(2, 'babys-breath'), ...times(2, 'ruscus')],
  'every-stem-has-a-job': [...times(2, 'gerbera'), ...times(4, 'spray-rose'), ...times(2, 'babys-breath'), ...times(2, 'leatherleaf-fern')],
  'round-and-even': ['rose', ...times(4, 'alstroemeria'), 'rose', ...times(3, 'waxflower'), ...times(2, 'silver-dollar-eucalyptus')],
  'spiral-hand-tie': ['rose', ...times(2, 'carnation'), 'rose', ...times(2, 'waxflower'), ...times(3, 'ruscus')],
  'color-neighbours': ['sunflower', 'lily', ...times(3, 'spray-rose'), ...times(2, 'babys-breath'), ...times(3, 'ruscus')],
  'one-color-three-sizes': [...times(3, 'rose'), ...times(3, 'carnation'), ...times(3, 'waxflower'), ...times(2, 'silver-dollar-eucalyptus')],
  'opposites-attract': ['sunflower', ...times(5, 'tulip'), ...times(2, 'statice'), ...times(2, 'leatherleaf-fern')],
  'one-bright-note': ['gerbera', ...times(5, 'chrysanthemum'), ...times(3, 'babys-breath'), ...times(2, 'ruscus')],
  'let-the-leaves-work': ['gerbera', ...times(2, 'carnation'), ...times(2, 'leatherleaf-fern'), ...times(3, 'salal'), ...times(3, 'ruscus')],
  'spikes-and-rounds': ['sunflower', ...times(4, 'snapdragon'), ...times(2, 'goldenrod'), ...times(3, 'olive')],
  'winter-greens': ['amaryllis', ...times(2, 'chrysanthemum'), 'hypericum', ...times(5, 'noble-fir')],
  'low-and-lush': ['hydrangea', ...times(4, 'spray-rose'), ...times(2, 'statice'), ...times(2, 'leatherleaf-fern')],
  'jam-jar-row': ['gerbera', ...times(3, 'spray-rose'), 'babys-breath', ...times(2, 'ruscus')],
  'autumn-gift-wrap': [...times(3, 'dahlia'), ...times(4, 'spray-rose'), ...times(3, 'salal'), ...times(2, 'olive')],
  'calm-in-white': [...times(3, 'rose:white'), ...times(4, 'chrysanthemum'), ...times(2, 'babys-breath'), ...times(3, 'silver-dollar-eucalyptus')],
  'spring-jar': ['peony', ...times(2, 'tulip'), ...times(2, 'ranunculus'), 'waxflower', ...times(2, 'olive')],
  'take-some-away': ['rose', ...times(2, 'carnation'), 'waxflower', 'ruscus'],
  'three-stems-only': ['rose', 'lisianthus', 'olive'],
};

/** The dome would hide the spikes this lesson is about. */
const tallAndSlim = arrangeAt('classic-cylinder', [
  ['olive', -15, 14],
  ['olive', 15, 15],
  ['delphinium', 0, 35],
  ['delphinium', -9, 30],
  ['delphinium', 10, 28],
  ['delphinium', 5, 23],
  ['babys-breath', -9, 14],
  ['babys-breath', 9, 12],
  ['hydrangea', -1, 9],
]);

const lessonPictures: Record<string, Bouquet> = Object.fromEntries([
  ...lessons.map(({ id, vaseId }) => [id, id === 'tall-and-slim' ? tallAndSlim : arrangeDome(vaseId, LESSON_STEMS[id]!, BY_HAND)]),
  ...ikebanaStyles.map((style) => [
    style.id,
    {
      vaseId: basin.id,
      stems: measure(style).map(({ stemId, angle, lengthCm }, i) => tiltStem({ stemId, tiltDeg: 0, rimX: 0, cutLengthCm: lengthCm }, SIDES[i]! * angle, basin)),
    },
  ]),
]);

export const lessonPicture = (id: string): Bouquet => lessonPictures[id]!;

/** One way to answer each challenge, in the vase its story asks for and from the bunches it offers. */
const CHALLENGE_BOUQUETS: Record<string, readonly [vaseId: string | null, stemIds: readonly string[]]> = {
  'corner-shop-trio': ['classic-cylinder', [...times(5, 'rose'), ...times(3, 'babys-breath'), ...times(2, 'ruscus'), 'silver-dollar-eucalyptus']],
  'dinner-in-an-hour': ['pitcher', [...times(3, 'sunflower'), ...times(3, 'ruscus'), ...times(2, 'silver-dollar-eucalyptus')]],
  'birthday-gift': [null, ['hydrangea', ...times(5, 'tulip'), 'hydrangea', ...times(3, 'babys-breath'), ...times(3, 'ruscus'), 'silver-dollar-eucalyptus']],
  'one-bunch-rescue': ['jam-jar', [...times(2, 'gerbera'), ...times(3, 'spray-rose'), 'babys-breath', ...times(2, 'leatherleaf-fern')]],
  'spring-market': ['basket', ['peony', ...times(4, 'ranunculus'), 'peony', ...times(3, 'waxflower'), ...times(3, 'olive')]],
  'white-dinner': ['low-bowl', [...times(5, 'chrysanthemum'), ...times(4, 'babys-breath'), 'ruscus', ...times(3, 'silver-dollar-eucalyptus')]],
  'autumn-doorstep': ['terracotta-pot', [...times(3, 'dahlia'), ...times(4, 'spray-rose'), ...times(3, 'salal'), 'olive']],
  'lavender-lunch': [
    'cube',
    ['anemone', ...times(3, 'lavender'), ...times(2, 'anemone'), ...times(3, 'lavender'), 'ruscus', ...times(2, 'silver-dollar-eucalyptus')],
  ],
  'thank-the-teacher': ['mug', ['sunflower', ...times(4, 'alstroemeria'), ...times(2, 'statice'), ...times(2, 'leatherleaf-fern')]],
  'anniversary-bouquet': [null, ['peony', ...times(2, 'rose'), 'peony', ...times(4, 'spray-rose'), ...times(3, 'waxflower'), ...times(2, 'olive')]],
  'holiday-host': [null, ['amaryllis', ...times(3, 'carnation'), ...times(3, 'hypericum'), ...times(4, 'noble-fir')]],
  'new-year-table': [
    'compote',
    [...times(2, 'lisianthus'), ...times(4, 'chrysanthemum'), ...times(2, 'babys-breath'), ...times(3, 'salal'), ...times(2, 'olive')],
  ],
  'one-big-bloom': ['bottle', ['amaryllis', 'ruscus', 'silver-dollar-eucalyptus']],
};

const challengePictures: Record<string, Bouquet> = Object.fromEntries(
  Object.entries(CHALLENGE_BOUQUETS).map(([id, [vaseId, stemIds]]) => [id, arrangeDome(vaseId, stemIds, BY_HAND)]),
);

export const challengePicture = (id: string): Bouquet => challengePictures[id]!;

/** Nobody knows what is in this one. */
export const surprisePicture: Bouquet = {
  ...arrangeDome(null, ['allium', 'zinnia', 'zinnia', 'craspedia', 'craspedia', 'parrot-tulip', 'thistle', 'thistle', 'salal', 'salal'], BY_HAND),
  wrapId: 'brown-bag',
};
