import stemData from '../../data/stems.json';
import { RULES } from './rules';
import type { Catalog, StemAsset } from './types';

const { focal, secondary, filler, greenery } = RULES.balance;

export const catalog: Catalog = {
  stems: stemData.stems as StemAsset[],
  vases: [
    {
      id: 'bud-vase',
      name: 'Bud vase',
      heightCm: 15,
      rimDiameterCm: 3,
      maxStems: 3,
      idealHeightRatio: [1.3, 1.8],
      idealWidthRatio: [0.2, 0.9],
    },
    {
      id: 'jam-jar',
      name: 'Jam jar',
      heightCm: 13,
      rimDiameterCm: 7,
      maxStems: 12,
      idealHeightRatio: [1.2, 1.6],
      idealWidthRatio: [0.8, 1.3],
    },
    {
      id: 'classic-cylinder',
      name: 'Classic cylinder',
      heightCm: 20,
      rimDiameterCm: 10,
      maxStems: 25,
      idealHeightRatio: [1.3, 1.7],
      idealWidthRatio: [0.8, 1.2],
    },
    {
      id: 'low-bowl',
      name: 'Low bowl',
      heightCm: 10,
      rimDiameterCm: 18,
      maxStems: 30,
      idealHeightRatio: [1.1, 1.7],
      idealWidthRatio: [1.5, 2.4],
    },
    {
      id: 'tall-cylinder',
      name: 'Tall cylinder',
      heightCm: 25,
      rimDiameterCm: 11,
      maxStems: 25,
      idealHeightRatio: [1.1, 1.5],
      idealWidthRatio: [0.7, 1.2],
    },
    {
      id: 'trumpet',
      name: 'Trumpet vase',
      heightCm: 24,
      rimDiameterCm: 14,
      maxStems: 30,
      idealHeightRatio: [1.1, 1.5],
      idealWidthRatio: [0.9, 1.4],
    },
    {
      id: 'fishbowl',
      name: 'Fishbowl',
      heightCm: 15,
      rimDiameterCm: 9,
      maxStems: 20,
      idealHeightRatio: [1.0, 1.5],
      idealWidthRatio: [1.0, 1.7],
    },
    {
      id: 'pitcher',
      name: 'Enamel pitcher',
      heightCm: 19,
      rimDiameterCm: 10,
      maxStems: 20,
      idealHeightRatio: [1.2, 1.6],
      idealWidthRatio: [0.8, 1.3],
    },
    {
      id: 'compote',
      name: 'Footed bowl',
      heightCm: 13,
      rimDiameterCm: 17,
      maxStems: 30,
      idealHeightRatio: [1.1, 1.6],
      idealWidthRatio: [1.4, 2.3],
    },
  ],
  rubrics: [{ id: 'default', weights: RULES.weights, idealRoleShare: { focal, secondary, filler, greenery }, passScore: RULES.passScore }],
};
