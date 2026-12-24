export interface StoreBunch {
  id: string;
  name: string;
  priceCents: number;
  contents: readonly { stemId: string; count: number }[];
}

export interface BudgetChallenge {
  id: string;
  title: string;
  brief: string;
  budgetCents: number;
  maxBunches: number;
  bunchIds: readonly string[];
}

export const storeBunches: readonly StoreBunch[] = [
  { id: 'roses', name: 'Half dozen roses', priceCents: 799, contents: [{ stemId: 'rose', count: 6 }] },
  { id: 'sunflowers', name: 'Sunflower trio', priceCents: 599, contents: [{ stemId: 'sunflower', count: 3 }] },
  { id: 'hydrangeas', name: 'Hydrangea pair', priceCents: 699, contents: [{ stemId: 'hydrangea', count: 2 }] },
  { id: 'carnations', name: 'Carnation bunch', priceCents: 499, contents: [{ stemId: 'carnation', count: 8 }] },
  { id: 'tulips', name: 'Ten tulips', priceCents: 699, contents: [{ stemId: 'tulip', count: 10 }] },
  { id: 'alstroemeria', name: 'Alstroemeria bunch', priceCents: 549, contents: [{ stemId: 'alstroemeria', count: 5 }] },
  { id: 'babys-breath', name: "Baby's breath", priceCents: 449, contents: [{ stemId: 'babys-breath', count: 5 }] },
  {
    id: 'purple-filler',
    name: 'Statice and fern',
    priceCents: 499,
    contents: [{ stemId: 'statice', count: 4 }, { stemId: 'leatherleaf-fern', count: 4 }],
  },
  {
    id: 'greens',
    name: 'Mixed greens',
    priceCents: 399,
    contents: [{ stemId: 'ruscus', count: 3 }, { stemId: 'silver-dollar-eucalyptus', count: 3 }],
  },
  {
    id: 'garden-mix',
    name: 'Garden mix',
    priceCents: 999,
    contents: [
      { stemId: 'gerbera', count: 2 },
      { stemId: 'spray-rose', count: 3 },
      { stemId: 'babys-breath', count: 2 },
      { stemId: 'leatherleaf-fern', count: 3 },
    ],
  },
  { id: 'mums', name: 'White mums', priceCents: 499, contents: [{ stemId: 'chrysanthemum', count: 5 }] },
  { id: 'ranunculus', name: 'Ranunculus bunch', priceCents: 799, contents: [{ stemId: 'ranunculus', count: 8 }] },
  { id: 'peonies', name: 'Peony trio', priceCents: 1199, contents: [{ stemId: 'peony', count: 3 }] },
  { id: 'anemones', name: 'Blue anemones', priceCents: 699, contents: [{ stemId: 'anemone', count: 6 }] },
  {
    id: 'meadow',
    name: 'Meadow bunch',
    priceCents: 899,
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
    priceCents: 549,
    contents: [{ stemId: 'waxflower', count: 4 }, { stemId: 'olive', count: 4 }],
  },
  { id: 'dahlias', name: 'Dahlia five', priceCents: 899, contents: [{ stemId: 'dahlia', count: 5 }] },
  { id: 'lavender', name: 'Lavender bundle', priceCents: 499, contents: [{ stemId: 'lavender', count: 8 }] },
  { id: 'spray-roses', name: 'Spray roses', priceCents: 649, contents: [{ stemId: 'spray-rose', count: 5 }] },
  {
    id: 'hedgerow',
    name: 'Hedgerow greens',
    priceCents: 449,
    contents: [{ stemId: 'salal', count: 3 }, { stemId: 'olive', count: 3 }],
  },
  { id: 'amaryllis', name: 'Amaryllis pair', priceCents: 999, contents: [{ stemId: 'amaryllis', count: 2 }] },
  {
    id: 'holiday-greens',
    name: 'Fir and berries',
    priceCents: 599,
    contents: [{ stemId: 'noble-fir', count: 4 }, { stemId: 'hypericum', count: 4 }],
  },
  { id: 'lisianthus', name: 'Lisianthus bunch', priceCents: 749, contents: [{ stemId: 'lisianthus', count: 5 }] },
  {
    id: 'blue-mix',
    name: 'Blue cottage mix',
    priceCents: 1099,
    contents: [
      { stemId: 'hydrangea', count: 1 },
      { stemId: 'anemone', count: 3 },
      { stemId: 'thistle', count: 3 },
      { stemId: 'silver-dollar-eucalyptus', count: 3 },
    ],
  },
];

export const budgetChallenges: readonly BudgetChallenge[] = [
  {
    id: 'corner-shop-trio',
    title: 'Corner shop trio',
    brief: 'Three bunches from the bucket by the door. Make them look like one bouquet.',
    budgetCents: 1800,
    maxBunches: 3,
    bunchIds: ['roses', 'carnations', 'tulips', 'babys-breath', 'purple-filler', 'greens'],
  },
  {
    id: 'ten-dollar-table',
    title: 'Ten-dollar table',
    brief: 'Dinner is in an hour. Two bunches, ten dollars.',
    budgetCents: 1000,
    maxBunches: 2,
    bunchIds: ['sunflowers', 'carnations', 'alstroemeria', 'babys-breath', 'purple-filler', 'greens', 'garden-mix'],
  },
  {
    id: 'birthday-gift',
    title: 'Birthday gift',
    brief: 'A generous bouquet for a friend, still from the supermarket.',
    budgetCents: 2500,
    maxBunches: 4,
    bunchIds: ['roses', 'sunflowers', 'hydrangeas', 'carnations', 'tulips', 'alstroemeria', 'babys-breath', 'purple-filler', 'greens'],
  },
  {
    id: 'one-bunch-rescue',
    title: 'One-bunch rescue',
    brief: 'You grabbed one mixed bunch on the way. Cut it, sort it and make it look chosen.',
    budgetCents: 1000,
    maxBunches: 1,
    bunchIds: ['garden-mix', 'meadow'],
  },
  {
    id: 'spring-market',
    title: 'Spring market',
    brief: 'Everything is in season and nothing lasts long. Make the most of today.',
    budgetCents: 2600,
    maxBunches: 3,
    bunchIds: ['peonies', 'ranunculus', 'tulips', 'anemones', 'spring-green', 'greens'],
  },
  {
    id: 'white-dinner',
    title: 'White dinner',
    brief: 'The host asked for something quiet. Keep it pale and keep it cheap.',
    budgetCents: 2300,
    maxBunches: 4,
    bunchIds: ['mums', 'roses', 'babys-breath', 'greens', 'spring-green', 'hydrangeas'],
  },
  {
    id: 'autumn-doorstep',
    title: 'Autumn doorstep',
    brief: 'New neighbours have moved in. Bring something warm and rich.',
    budgetCents: 2400,
    maxBunches: 4,
    bunchIds: ['dahlias', 'spray-roses', 'carnations', 'babys-breath', 'spring-green', 'hedgerow', 'greens'],
  },
  {
    id: 'lavender-lunch',
    title: 'Lavender lunch',
    brief: 'A table outside, a blue cloth and four guests. Keep the colors cool.',
    budgetCents: 2200,
    maxBunches: 3,
    bunchIds: ['blue-mix', 'lavender', 'hydrangeas', 'tulips', 'anemones', 'purple-filler', 'greens', 'sunflowers'],
  },
  {
    id: 'thank-the-teacher',
    title: 'Thank the teacher',
    brief: 'The class put coins in a jar. Fifteen dollars has to look like more.',
    budgetCents: 1500,
    maxBunches: 3,
    bunchIds: ['sunflowers', 'carnations', 'mums', 'alstroemeria', 'babys-breath', 'purple-filler', 'greens', 'hedgerow', 'garden-mix'],
  },
  {
    id: 'anniversary-splurge',
    title: 'Anniversary splurge',
    brief: 'Forty dollars and five bunches. The hard part is knowing when to stop.',
    budgetCents: 4000,
    maxBunches: 5,
    bunchIds: ['peonies', 'roses', 'spray-roses', 'ranunculus', 'carnations', 'babys-breath', 'spring-green', 'greens', 'hedgerow'],
  },
  {
    id: 'holiday-host',
    title: 'Holiday host',
    brief: 'You are due at dinner in an hour. Bring something that smells of winter.',
    budgetCents: 2000,
    maxBunches: 3,
    bunchIds: ['roses', 'carnations', 'mums', 'holiday-greens', 'amaryllis', 'babys-breath', 'greens'],
  },
  {
    id: 'new-year-table',
    title: 'New Year table',
    brief: 'White, green and a touch of purple. The tree is down and the room looks empty.',
    budgetCents: 2500,
    maxBunches: 4,
    bunchIds: ['mums', 'hydrangeas', 'lisianthus', 'babys-breath', 'greens', 'hedgerow', 'holiday-greens'],
  },
  {
    id: 'one-big-bloom',
    title: 'One big bloom',
    brief: 'The amaryllis takes nearly half your money. Spend the rest on what helps it.',
    budgetCents: 2200,
    maxBunches: 3,
    bunchIds: ['amaryllis', 'carnations', 'mums', 'babys-breath', 'holiday-greens', 'greens', 'hedgerow'],
  },
];

export const findBunch = (id: string) => storeBunches.find((bunch) => bunch.id === id);

export const formatPrice = (cents: number) => `$${(cents / 100).toFixed(2)}`;

export const basketTotal = (basket: readonly string[]) =>
  basket.reduce((sum, id) => sum + (findBunch(id)?.priceCents ?? 0), 0);

/** Explains why a bunch can't be added, or returns null when it can. */
export function whyCannotAdd(basket: readonly string[], bunchId: string, challenge: BudgetChallenge): string | null {
  if (basket.length >= challenge.maxBunches) return 'Basket full';
  if (basketTotal([...basket, bunchId]) > challenge.budgetCents) return 'Over budget';
  return null;
}

/** How many of each stem the basket holds. */
export function stockFrom(basket: readonly string[]): Record<string, number> {
  const stock: Record<string, number> = {};
  for (const { stemId, count } of basket.flatMap((id) => findBunch(id)?.contents ?? [])) {
    stock[stemId] = (stock[stemId] ?? 0) + count;
  }
  return stock;
}
