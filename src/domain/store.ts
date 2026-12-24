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
