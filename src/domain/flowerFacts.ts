import type { Range } from './types';

export const sources = {
  thursd: { name: 'Thursd, rose bud sizes', url: 'https://thursd.com/articles/do-you-know-the-four-different-bud-sizes-in-roses' },
  dahliaSociety: { name: 'American Dahlia Society, size classes', url: 'https://www.dahlia.org/guide/size.html' },
  johnnys: { name: "Johnny's Selected Seeds", url: 'https://www.johnnyseeds.com/flowers/' },
  ncState: { name: 'NC State Extension Plant Toolbox', url: 'https://plants.ces.ncsu.edu/' },
  fiftyFlowers: { name: 'FiftyFlowers, king protea', url: 'https://fiftyflowers.com/products/King-Protea-Flower' },
  tulips: { name: 'Gardening Know How, tulip types', url: 'https://www.gardeningknowhow.com/ornamental/bulbs/tulips/different-varieties-of-tulip.htm' },
  almanac: { name: 'The Old Farmer’s Almanac, flower meanings', url: 'https://www.almanac.com/flower-meanings-language-flowers' },
  aspca: { name: 'ASPCA, toxic and non-toxic plants', url: 'https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants' },
} as const;
export type SourceId = keyof typeof sources;

interface Kind {
  name: string;
  acrossCm?: Range;
  text: string;
}

interface FlowerFacts {
  /** Width of one bloom across the kinds you can buy. Left out when no source gives one. */
  acrossCm?: Range;
  sizeSource?: SourceId;
  /** Traditional meaning. Books disagree, so this is one tradition and not a fixed code. */
  meaning?: string;
  /** True when the ASPCA lists it as non-toxic to both cats and dogs. */
  isPetSafe?: boolean;
  kinds?: readonly Kind[];
  kindsSource?: SourceId;
}

const dahliaKinds: readonly Kind[] = [
  { name: 'Giant', acrossCm: [25, 30], text: 'Wider than a dinner plate. One is a whole arrangement.' },
  { name: 'Medium', acrossCm: [15, 20], text: 'Big enough to be the only star in a vase.' },
  { name: 'Small', acrossCm: [10, 15], text: 'The most useful size for bouquets.' },
  { name: 'Ball', acrossCm: [5, 9], text: 'Tight, rolled petals in a neat globe.' },
  { name: 'Pompon', acrossCm: [3, 5], text: 'A perfect little sphere, no wider than a golf ball or two.' },
  { name: 'Cactus', text: 'Narrow petals that roll back into spikes. A form, not a size.' },
];

const tulipKinds: readonly Kind[] = [
  { name: 'Single', text: 'The classic egg shape on a tall stem.' },
  { name: 'Double', text: 'Packed with petals like a peony, on a shorter stem.' },
  { name: 'Parrot', text: 'Ruffled, twisted petals, often with green streaks.' },
  { name: 'Fringed', text: 'A fine frill along the edge of each petal.' },
  { name: 'Lily-flowered', text: 'Slim, with pointed petals that arch outwards.' },
];

export const flowerFacts: Record<string, FlowerFacts> = {
  rose: {
    acrossCm: [2.5, 8],
    sizeSource: 'thursd',
    meaning: 'Red means love. Yellow once meant jealousy, and today it means friendship.',
    kinds: [
      { name: 'Premium', acrossCm: [7, 8], text: 'The florist rose, on a long stem.' },
      { name: 'Supermarket', acrossCm: [4, 5], text: 'Smaller and cheaper. Use more of them, or treat them as support.' },
      { name: 'Sweetheart', acrossCm: [2.5, 3.5], text: 'A tiny single rose, good for buttonholes and jars.' },
      { name: 'Spray', text: 'Four to six small blooms on one branching stem.' },
      { name: 'Garden', text: 'Packed with petals and often scented. It opens wide and fades sooner.' },
    ],
    kindsSource: 'thursd',
  },
  'garden-rose': { meaning: 'White roses stand for a new beginning.' },
  'spray-rose': { meaning: 'Like other roses, the color carries the message.' },
  sunflower: { acrossCm: [10, 15], sizeSource: 'johnnys', meaning: 'Adoration for the short ones. Pride for the tall ones.' },
  hydrangea: { meaning: 'Boasting, in the old books. Most people now send it as a thank-you.' },
  gerbera: { acrossCm: [8, 15], sizeSource: 'ncState', meaning: 'Daisies stand for innocence.', isPetSafe: true },
  lily: { meaning: 'White lilies mean purity. Yellow ones mean good cheer, or a fib.' },
  peony: { meaning: 'Bashfulness.' },
  dahlia: { acrossCm: [3, 30], sizeSource: 'dahliaSociety', meaning: 'A change of heart.', kinds: dahliaKinds, kindsSource: 'dahliaSociety' },
  'pompon-dahlia': { acrossCm: [3, 5], sizeSource: 'dahliaSociety', meaning: 'A change of heart.', kinds: dahliaKinds, kindsSource: 'dahliaSociety' },
  amaryllis: { acrossCm: [13, 20], sizeSource: 'ncState', meaning: 'Pride and splendid beauty.' },
  'king-protea': { acrossCm: [15, 25], sizeSource: 'fiftyFlowers' },
  carnation: { acrossCm: [3, 8], sizeSource: 'ncState', meaning: 'Deep red means a sore heart. Yellow means disdain, so choose with care.' },
  alstroemeria: { acrossCm: [3, 8], sizeSource: 'ncState', isPetSafe: true },
  tulip: { meaning: 'Red is a declaration of love. Yellow is love without hope.', kinds: tulipKinds, kindsSource: 'tulips' },
  'parrot-tulip': { meaning: 'Red is a declaration of love. Yellow is love without hope.', kinds: tulipKinds, kindsSource: 'tulips' },
  ranunculus: { acrossCm: [3, 8], sizeSource: 'johnnys', meaning: 'You are radiant with charm.' },
  snapdragon: { meaning: 'Presumption.', isPetSafe: true },
  chrysanthemum: { meaning: 'White means truth. Red means love.' },
  daffodil: { meaning: 'Regard, and the promise of a fresh start.' },
  anemone: { acrossCm: [3, 8], sizeSource: 'ncState', meaning: 'Forsaken, or waiting for someone.' },
  lisianthus: { acrossCm: [5, 8], sizeSource: 'johnnys' },
  delphinium: { meaning: 'Lightness of heart.' },
  zinnia: { acrossCm: [8, 15], sizeSource: 'ncState', meaning: 'Thoughts of absent friends.', isPetSafe: true },
  cosmos: { acrossCm: [5, 10], sizeSource: 'ncState' },
  scabiosa: { acrossCm: [5, 8], sizeSource: 'ncState' },
  'babys-breath': { isPetSafe: true },
  lavender: { meaning: 'Distrust, oddly. Send it for the scent.' },
  goldenrod: { meaning: 'Take care.' },
  'leatherleaf-fern': { meaning: 'Fascination.' },
};

/** Everyday things to hold a flower against. */
export const sizeReferences = [
  { name: 'Golf ball', acrossCm: 4.3 },
  { name: 'Tennis ball', acrossCm: 6.7 },
  { name: 'Dinner plate', acrossCm: 26 },
] as const;
