import { arrangeDome } from './arrange';
import type { Bouquet, PlacedStem, ScorePart } from './types';

export const PUZZLE_ANSWERS = ['proportion', 'balance', 'color', 'silhouette', 'spiral'] as const satisfies readonly ScorePart[];

export interface Puzzle {
  id: string;
  answer: (typeof PUZZLE_ANSWERS)[number];
  why: string;
  broken: Bouquet;
  fixed: Bouquet;
}

const changeEach = ({ vaseId, stems }: Bouquet, change: (stem: PlacedStem) => Partial<PlacedStem>): Bouquet => ({
  vaseId,
  stems: stems.map((stem) => ({ ...stem, ...change(stem) })),
});

const pinks = arrangeDome('classic-cylinder', [
  'rose',
  'rose',
  'rose',
  'carnation',
  'carnation',
  'waxflower',
  'waxflower',
  'carnation',
  'ruscus',
  'ruscus',
  'silver-dollar-eucalyptus',
]);
const reds = arrangeDome('classic-cylinder', [
  'rose:red',
  'rose:red',
  'rose:red',
  'carnation:red',
  'carnation:red',
  'babys-breath',
  'babys-breath',
  'carnation:red',
  'salal',
  'salal',
  'ruscus',
]);
const golds = arrangeDome('classic-cylinder', [
  'sunflower',
  'snapdragon',
  'snapdragon',
  'goldenrod',
  'goldenrod',
  'sunflower',
  'snapdragon',
  'olive',
  'olive',
  'olive',
  'olive',
]);
const whites = arrangeDome('classic-cylinder', [
  'chrysanthemum',
  'chrysanthemum',
  'chrysanthemum',
  'babys-breath',
  'babys-breath',
  'rose',
  'rose',
  'rose',
  'silver-dollar-eucalyptus',
  'silver-dollar-eucalyptus',
  'ruscus',
]);
const bowl = arrangeDome('low-bowl', [
  'hydrangea:white',
  'carnation:white',
  'carnation:white',
  'babys-breath',
  'babys-breath',
  'silver-dollar-eucalyptus',
  'silver-dollar-eucalyptus',
  'olive',
  'olive',
]);
const peaches = arrangeDome(null, [
  'rose:peach',
  'rose:peach',
  'spray-rose',
  'spray-rose',
  'waxflower',
  'waxflower',
  'rose:peach',
  'spray-rose',
  'spray-rose',
  'silver-dollar-eucalyptus',
  'silver-dollar-eucalyptus',
  'olive',
  'olive',
]);
const crossEvery = (step: number): Bouquet => ({ ...peaches, stems: peaches.stems.map((stem, i) => ({ ...stem, lean: i % step === 0 ? 'ccw' : 'cw' })) });

export const puzzles: readonly Puzzle[] = [
  {
    id: 'straight-from-the-shop',
    answer: 'proportion',
    why: 'The stems were never cut, so the flowers tower over the vase. Above the rim, aim for about one and a half times its height.',
    broken: changeEach(pinks, ({ cutLengthCm }) => ({ cutLengthCm: Math.min(cutLengthCm + 17, 60) })),
    fixed: pinks,
  },
  {
    id: 'leaning-over',
    answer: 'silhouette',
    why: 'Every stem leans to the right, so one side is empty. Turn the vase as you work and fill both sides.',
    broken: changeEach(reds, ({ tiltDeg, rimX }) => ({ tiltDeg: Math.abs(tiltDeg), rimX: Math.abs(rimX) })),
    fixed: reds,
  },
  {
    id: 'a-dozen-roses',
    answer: 'balance',
    why: 'Roses only. With no small flowers, filler or leaves, nothing makes the roses stand out.',
    broken: arrangeDome('classic-cylinder', Array<string>(7).fill('rose:red')),
    fixed: reds,
  },
  {
    id: 'one-loud-guest',
    answer: 'color',
    why: 'Orange, blue, purple and yellow clash. Try pink with white.',
    broken: arrangeDome('classic-cylinder', [
      'gerbera',
      'tulip',
      'anemone',
      'alstroemeria',
      'snapdragon',
      'statice',
      'goldenrod',
      'ruscus',
      'ruscus',
      'olive',
      'gerbera',
    ]),
    fixed: pinks,
  },
  {
    id: 'hidden-guests',
    answer: 'proportion',
    why: 'This bowl is for a dinner table, and nobody can see over it. In a low bowl, keep the flowers low too.',
    broken: changeEach(bowl, ({ cutLengthCm }) => ({ cutLengthCm: cutLengthCm + 10 })),
    fixed: bowl,
  },
  {
    id: 'all-leaves',
    answer: 'balance',
    why: 'The leaves have taken over and the flowers look lost. Leaves should fill about a quarter of the bouquet.',
    broken: arrangeDome('classic-cylinder', [
      'carnation:white',
      'babys-breath',
      'salal',
      'salal',
      'salal',
      'leatherleaf-fern',
      'leatherleaf-fern',
      'salal',
      'ruscus',
    ]),
    fixed: whites,
  },
  {
    id: 'left-behind',
    answer: 'silhouette',
    why: 'All the weight is on the left. Balance does not mean matching, but both sides should feel equally full.',
    broken: changeEach(golds, ({ tiltDeg, rimX }) => ({ tiltDeg: -Math.abs(tiltDeg), rimX: -Math.abs(rimX) })),
    fixed: golds,
  },
  {
    id: 'one-of-each',
    answer: 'color',
    why: 'Yellow, purple, blue, pink and red are one plan too many. Purple with a little yellow is enough.',
    broken: arrangeDome('classic-cylinder', [
      'sunflower',
      'tulip',
      'anemone',
      'alstroemeria',
      'carnation:red',
      'statice',
      'goldenrod',
      'ruscus',
      'ruscus',
      'olive',
      'olive',
    ]),
    fixed: arrangeDome('classic-cylinder', [
      'sunflower',
      'tulip',
      'tulip',
      'statice',
      'statice',
      'tulip',
      'tulip',
      'leatherleaf-fern',
      'leatherleaf-fern',
      'ruscus',
    ]),
  },
  {
    id: 'tangled-hand-tie',
    answer: 'spiral',
    why: 'The dark red stems lean against the rest, so the bunch jams at the string. Lay every stem at the same slant.',
    broken: crossEvery(3),
    fixed: peaches,
  },
  {
    id: 'long-handle',
    answer: 'proportion',
    why: 'The spiral is fine, but the flowers stand too far above the string. Slide them down and cut the ends level.',
    broken: changeEach(peaches, ({ cutLengthCm }) => ({ cutLengthCm: cutLengthCm + 14 })),
    fixed: peaches,
  },
];
