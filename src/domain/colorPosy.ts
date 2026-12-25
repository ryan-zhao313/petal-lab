import { catalog } from './catalog';
import { HARMONIES, hexToOklch, missBy, NEUTRAL_CHROMA, type Harmony } from './scoreColor';
import type { StemAsset } from './types';

export type PlanName = Exclude<Harmony, 'neutral'>;

export interface PosyFlower {
  /** The stem, with a color where it is not the usual one, such as `rose:white`. */
  key: string;
  name: string;
  stem: StemAsset;
  hue: number;
  isNeutral: boolean;
}

/** Flowers with round heads, which read well from above. */
const ROUND = [
  'rose',
  'ranunculus',
  'dahlia',
  'gerbera',
  'zinnia',
  'anemone',
  'lisianthus',
  'carnation',
  'chrysanthemum',
  'garden-rose',
  'hydrangea',
  'scabiosa',
  'pompon-dahlia',
  'cosmos',
  'sunflower',
  'peony',
  'camellia',
  'allium',
  'daffodil',
  'craspedia',
  'thistle',
];

const flowers: readonly PosyFlower[] = ROUND.map((id) => catalog.stems.find((stem) => stem.id === id)!).flatMap((stem) =>
  [{ id: '', name: '', hex: stem.colorHex }, ...(stem.otherColors ?? [])].map((color) => {
    const { hue, chroma } = hexToOklch(color.hex);
    return {
      key: color.id ? `${stem.id}:${color.id}` : stem.id,
      name: color.id ? `${stem.name}, ${color.name.toLowerCase()}` : stem.name,
      stem: { ...stem, colorHex: color.hex },
      hue,
      isNeutral: chroma < NEUTRAL_CHROMA,
    };
  }),
);

const whites = flowers.filter(({ isNeutral }) => isNeutral);
/** The white flowers change this often as the wheel turns, so none looks stuck. */
const WHITES_EVERY_DEGREES = 12;

/**
 * Which color of the plan each flower takes: the middle one first, then the six around it. Facing flowers match, so no
 * color gathers on one side.
 */
const PLACES: Record<PlanName, readonly number[]> = {
  monochrome: [0, 0, 0, 0, 0, 0, 0],
  analogous: [0, 0, 0, 0, 0, 0, 0],
  complementary: [0, 0, 1, 0, 0, 1, 0],
  triadic: [2, 0, 1, 0, 0, 1, 0],
};
/** No flower is teal. In a plan of several colors, the closest one stands in, such as green opposite pink. */
const STAND_IN_DEGREES = 55;

function kindsNear(hue: number, reach: number, canStandIn: boolean): PosyFlower[] {
  const colored = flowers.filter(({ isNeutral }) => !isNeutral).map((flower) => ({ flower, miss: missBy(flower.hue, hue, { centres: [0], reach }) }));
  const least = Math.min(...colored.map(({ miss }) => miss));
  if (least > (canStandIn ? STAND_IN_DEGREES - reach : 0)) return [];
  const fitting = colored.filter(({ miss }) => miss <= (least === 0 ? 0 : least + 8)).map(({ flower }) => flower);
  return fitting.filter(({ stem }, place) => fitting.findIndex((other) => other.stem.id === stem.id) === place);
}

/** Seven flowers for a small round bunch, the middle one first. White fills in where no flower has the color. */
export function pickPosy(planName: PlanName, base: number): PosyFlower[] {
  const { centres, reach } = HARMONIES.find(({ name }) => name === planName)!;
  const places = PLACES[planName];
  const hasSeveral = centres.length > 1 && planName !== 'analogous';
  const kinds = centres.map((centre) => kindsNear(base + centre, reach, hasSeveral));
  return places.map((color, place) => {
    // Places 1 and 4 face each other, as do 2 and 5, and 3 and 6.
    const turn = hasSeveral && place > 3 ? place - 3 : place;
    const nth = places.slice(0, turn).filter((other) => other === color).length;
    const options = kinds[color]!;
    return options.length ? options[nth % options.length]! : whites[(place + Math.floor(base / WHITES_EVERY_DEGREES)) % whites.length]!;
  });
}

const NAMES: readonly [until: number, name: string][] = [
  [14, 'Pink'],
  [34, 'Red'],
  [72, 'Orange'],
  [106, 'Yellow'],
  [165, 'Green'],
  [220, 'Teal'],
  [285, 'Blue'],
  [328, 'Purple'],
  [360, 'Pink'],
];

export const hueName = (hue: number) => NAMES.find(([until]) => hue < until)![1];
export const isWarm = (hue: number) => hue < 115 || hue >= 330;
