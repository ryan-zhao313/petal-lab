import type { Stock } from './types';

export interface Bunch {
  id: string;
  name: string;
  contents: readonly { stemId: string; count: number }[];
}

export interface Challenge {
  id: string;
  title: string;
  brief: string;
  maxBunches: number;
  /** The first one is the challenge's picture in the list. */
  bunchIds: readonly string[];
}

export const bunches: readonly Bunch[] = [
  { id: 'roses', name: 'Half dozen roses', contents: [{ stemId: 'rose', count: 6 }] },
  { id: 'sunflowers', name: 'Sunflower trio', contents: [{ stemId: 'sunflower', count: 3 }] },
  { id: 'hydrangeas', name: 'Hydrangea pair', contents: [{ stemId: 'hydrangea', count: 2 }] },
  { id: 'carnations', name: 'Carnation bunch', contents: [{ stemId: 'carnation', count: 8 }] },
  { id: 'tulips', name: 'Ten tulips', contents: [{ stemId: 'tulip', count: 10 }] },
  { id: 'alstroemeria', name: 'Alstroemeria bunch', contents: [{ stemId: 'alstroemeria', count: 5 }] },
  { id: 'babys-breath', name: "Baby's breath", contents: [{ stemId: 'babys-breath', count: 5 }] },
  {
    id: 'purple-filler',
    name: 'Statice and fern',
    contents: [{ stemId: 'statice', count: 4 }, { stemId: 'leatherleaf-fern', count: 4 }],
  },
  {
    id: 'greens',
    name: 'Mixed greens',
    contents: [{ stemId: 'ruscus', count: 3 }, { stemId: 'silver-dollar-eucalyptus', count: 3 }],
  },
  {
    id: 'garden-mix',
    name: 'Garden mix',
    contents: [
      { stemId: 'gerbera', count: 2 },
      { stemId: 'spray-rose', count: 3 },
      { stemId: 'babys-breath', count: 2 },
      { stemId: 'leatherleaf-fern', count: 3 },
    ],
  },
  { id: 'mums', name: 'White mums', contents: [{ stemId: 'chrysanthemum', count: 5 }] },
  { id: 'ranunculus', name: 'Ranunculus bunch', contents: [{ stemId: 'ranunculus', count: 8 }] },
  { id: 'peonies', name: 'Peony trio', contents: [{ stemId: 'peony', count: 3 }] },
  { id: 'anemones', name: 'Blue anemones', contents: [{ stemId: 'anemone', count: 6 }] },
  {
    id: 'meadow',
    name: 'Meadow bunch',
    contents: [
      { stemId: 'sunflower', count: 1 },
      { stemId: 'snapdragon', count: 3 },
      { stemId: 'goldenrod', count: 3 },
      { stemId: 'olive', count: 3 },
    ],
  },
  {
    id: 'spring-green',
    name: 'Waxflower and olive',
    contents: [{ stemId: 'waxflower', count: 4 }, { stemId: 'olive', count: 4 }],
  },
  { id: 'dahlias', name: 'Dahlia five', contents: [{ stemId: 'dahlia', count: 5 }] },
  { id: 'lavender', name: 'Lavender bundle', contents: [{ stemId: 'lavender', count: 8 }] },
  { id: 'spray-roses', name: 'Spray roses', contents: [{ stemId: 'spray-rose', count: 5 }] },
  {
    id: 'hedgerow',
    name: 'Hedgerow greens',
    contents: [{ stemId: 'salal', count: 3 }, { stemId: 'olive', count: 3 }],
  },
  { id: 'amaryllis', name: 'Amaryllis pair', contents: [{ stemId: 'amaryllis', count: 2 }] },
  {
    id: 'holiday-greens',
    name: 'Fir and berries',
    contents: [{ stemId: 'noble-fir', count: 4 }, { stemId: 'hypericum', count: 4 }],
  },
  { id: 'lisianthus', name: 'Lisianthus bunch', contents: [{ stemId: 'lisianthus', count: 5 }] },
  {
    id: 'blue-mix',
    name: 'Blue cottage mix',
    contents: [
      { stemId: 'hydrangea', count: 1 },
      { stemId: 'anemone', count: 3 },
      { stemId: 'thistle', count: 3 },
      { stemId: 'silver-dollar-eucalyptus', count: 3 },
    ],
  },
  { id: 'irises', name: 'Five irises', contents: [{ stemId: 'iris', count: 5 }] },
  { id: 'stock', name: 'Stock bunch', contents: [{ stemId: 'stock', count: 5 }] },
  { id: 'sweet-peas', name: 'Sweet peas', contents: [{ stemId: 'sweet-pea', count: 8 }] },
  { id: 'billy-buttons', name: 'Billy buttons and olive', contents: [{ stemId: 'craspedia', count: 5 }, { stemId: 'olive', count: 3 }] },
];

export const challenges: readonly Challenge[] = [
  {
    id: 'corner-shop-trio',
    title: 'Corner shop trio',
    brief: 'Three bunches from the buckets by the door. Make them look like one bouquet.',
    maxBunches: 3,
    bunchIds: ['roses', 'carnations', 'tulips', 'babys-breath', 'purple-filler', 'greens'],
  },
  {
    id: 'dinner-in-an-hour',
    title: 'Dinner in an hour',
    brief: 'Friends are on their way. Two bunches are all you have time for.',
    maxBunches: 2,
    bunchIds: ['sunflowers', 'carnations', 'alstroemeria', 'babys-breath', 'purple-filler', 'greens', 'garden-mix'],
  },
  {
    id: 'birthday-gift',
    title: 'Birthday gift',
    brief: 'A generous bouquet for a friend who always remembers yours.',
    maxBunches: 4,
    bunchIds: ['tulips', 'roses', 'sunflowers', 'hydrangeas', 'carnations', 'alstroemeria', 'babys-breath', 'purple-filler', 'greens'],
  },
  {
    id: 'one-bunch-rescue',
    title: 'One-bunch rescue',
    brief: 'You grabbed one mixed bunch on the way. Cut it, sort it and make it look chosen.',
    maxBunches: 1,
    bunchIds: ['garden-mix', 'meadow'],
  },
  {
    id: 'spring-market',
    title: 'Spring market',
    brief: 'Everything is in season and nothing lasts long. Make the most of today.',
    maxBunches: 3,
    bunchIds: ['peonies', 'ranunculus', 'tulips', 'anemones', 'spring-green', 'greens'],
  },
  {
    id: 'white-dinner',
    title: 'White dinner',
    brief: 'The host asked for something quiet. Keep it pale and calm.',
    maxBunches: 4,
    bunchIds: ['mums', 'roses', 'babys-breath', 'greens', 'spring-green', 'hydrangeas'],
  },
  {
    id: 'autumn-doorstep',
    title: 'Autumn doorstep',
    brief: 'New neighbors have moved in. Bring something warm and rich.',
    maxBunches: 4,
    bunchIds: ['dahlias', 'spray-roses', 'carnations', 'babys-breath', 'spring-green', 'hedgerow', 'greens'],
  },
  {
    id: 'lavender-lunch',
    title: 'Lavender lunch',
    brief: 'A table outside, a blue cloth and four guests. Keep the colors cool.',
    maxBunches: 3,
    bunchIds: ['blue-mix', 'lavender', 'hydrangeas', 'tulips', 'anemones', 'purple-filler', 'greens', 'sunflowers'],
  },
  {
    id: 'thank-the-teacher',
    title: 'Thank the teacher',
    brief: 'The whole class helped to choose. Make it bright enough for a classroom.',
    maxBunches: 3,
    bunchIds: ['alstroemeria', 'sunflowers', 'carnations', 'mums', 'babys-breath', 'purple-filler', 'greens', 'hedgerow', 'garden-mix'],
  },
  {
    id: 'anniversary-bouquet',
    title: 'Anniversary bouquet',
    brief: 'Five bunches for two people. The hard part is knowing when to stop.',
    maxBunches: 5,
    bunchIds: ['ranunculus', 'peonies', 'roses', 'spray-roses', 'carnations', 'babys-breath', 'spring-green', 'greens', 'hedgerow'],
  },
  {
    id: 'holiday-host',
    title: 'Holiday host',
    brief: 'You are due at dinner in an hour. Bring something that smells of winter.',
    maxBunches: 3,
    bunchIds: ['holiday-greens', 'roses', 'carnations', 'mums', 'amaryllis', 'babys-breath', 'greens'],
  },
  {
    id: 'new-year-table',
    title: 'New Year table',
    brief: 'White, green and a touch of purple. The tree is down and the room looks empty.',
    maxBunches: 4,
    bunchIds: ['lisianthus', 'mums', 'hydrangeas', 'babys-breath', 'greens', 'hedgerow', 'holiday-greens'],
  },
  {
    id: 'one-big-bloom',
    title: 'One big bloom',
    brief: 'Start with the amaryllis. Then choose only what helps it shine.',
    maxBunches: 3,
    bunchIds: ['amaryllis', 'carnations', 'mums', 'babys-breath', 'holiday-greens', 'greens', 'hedgerow'],
  },
];

export const findBunch = (id: string) => bunches.find((bunch) => bunch.id === id);

/** How many of each stem the basket holds. */
export function stockFrom(basket: readonly string[]): Stock {
  const stock: Record<string, number> = {};
  for (const { stemId, count } of basket.flatMap((id) => findBunch(id)?.contents ?? [])) {
    stock[stemId] = (stock[stemId] ?? 0) + count;
  }
  return stock;
}
