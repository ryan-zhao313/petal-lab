import { catalog } from './catalog';

export interface IkebanaStyle {
  id: string;
  name: string;
  /** What the player learns from it, for the learning path. */
  goal: string;
  school: { name: string; url: string };
  /** The longest stem, as a multiple of the basin's width plus its depth. */
  longest: number;
  /** Longest first. `share` is of the stem before it, down to `leastShare` where teachers differ, and `angle` is degrees from upright. */
  stems: readonly { name: string; share: number; leastShare?: number; angle: number; stemId: string }[];
  /** Whether the school teaches that stems stay off the rim. */
  keepsOffRim: boolean;
  note: string;
}

const sogetsu = { name: 'Sogetsu', url: 'https://www.sogetsu.or.jp/e/' };

export const basin = catalog.vases.find(({ pins }) => pins)!;

/** The way each main stem leans in our pictures, longest first. -1 is left. Either side is right in a real bowl. */
export const SIDES = [-1, -1, 1];

/** Lengths and angles as teachers and students of each school publish them. `docs/ikebana.md` has the sources and their limits. */
export const ikebanaStyles: readonly IkebanaStyle[] = [
  {
    id: 'sogetsu-upright',
    name: 'Sogetsu, upright',
    goal: 'Set three stems so the longest one rises and half of the water stays open.',
    school: sogetsu,
    longest: 1.5,
    stems: [
      { name: 'Shin', share: 1, angle: 15, stemId: 'curly-willow' },
      { name: 'Soe', share: 0.75, angle: 45, stemId: 'curly-willow' },
      { name: 'Hikae', share: 0.75, leastShare: 0.5, angle: 75, stemId: 'rose' },
    ],
    keepsOffRim: true,
    note: 'The first shape many Sogetsu students learn. The pin holder sits to one side, so half of the water stays open.',
  },
  {
    id: 'sogetsu-slanting',
    name: 'Sogetsu, slanting',
    goal: 'Swap two leans and see the whole mood change.',
    school: sogetsu,
    longest: 1.5,
    stems: [
      { name: 'Shin', share: 1, angle: 45, stemId: 'forsythia' },
      { name: 'Soe', share: 0.75, angle: 15, stemId: 'forsythia' },
      { name: 'Hikae', share: 0.75, leastShare: 0.5, angle: 75, stemId: 'rose' },
    ],
    keepsOffRim: true,
    note: 'The two tall stems swap angles. The longest one now reaches out over the water. Our sources give the angles only, so the lengths here are the upright ones.',
  },
  {
    id: 'ohara-upright',
    name: 'Ohara, upright',
    goal: 'Build the same idea by another school’s rules.',
    school: { name: 'Ohara', url: 'https://www.ohararyu.or.jp/' },
    longest: 1,
    stems: [
      { name: 'Shu', share: 1, angle: 0, stemId: 'pussy-willow' },
      { name: 'Fuku', share: 2 / 3, angle: 45, stemId: 'pussy-willow' },
      { name: 'Kyaku', share: 3 / 4, angle: 60, stemId: 'rose' },
    ],
    keepsOffRim: false,
    note: 'Shorter and closer to the water. The Ohara school is known for starting this shallow-bowl style, called moribana. The angles here still need checking with a teacher.',
  },
];

/** Each stem with its length in cm, for the basin above. */
export function measure({ longest, stems }: IkebanaStyle) {
  let lengthCm = longest * (basin.rimDiameterCm + basin.heightCm);
  return stems.map((stem) => {
    lengthCm *= stem.share;
    return { ...stem, lengthCm: Math.round(lengthCm), leastCm: Math.round((lengthCm / stem.share) * (stem.leastShare ?? stem.share)) };
  });
}
