import type { Range, ScorePart, StemRole } from './types';

/** Every number the scoring uses. `docs/floral-rules.md` explains each one, and a test keeps the two the same. */
export const RULES = {
  weights: { proportion: 25, balance: 25, color: 20, silhouette: 15, spiral: 15 } satisfies Record<ScorePart, number>,
  passScore: 70,
  /** A rule passes at `pass` and clashes below `nudge`. */
  states: { pass: 0.85, nudge: 0.5 },
  proportion: { heightWeight: 0.7, widthWeight: 0.3, heightFalloff: 0.8, widthFalloff: 0.6, leafReach: 1.4 },
  balance: {
    focal: [0.25, 0.45],
    secondary: [0.15, 0.35],
    filler: [0.1, 0.25],
    greenery: [0.15, 0.35],
    shareFalloff: 0.2,
  } satisfies Record<StemRole, Range> & { shareFalloff: number } as Record<StemRole, Range> & { shareFalloff: number },
  color: { neutralChroma: 0.04, zeroAtDegrees: 30, tightReach: 15, analogousReach: 30 },
  silhouette: { symmetryWeight: 0.5, coverageWeight: 0.3, layersWeight: 0.2, idealLayers: 0.2, layersFromBlooms: 4 },
  ikebana: {
    lengthWeight: 45,
    angleWeight: 30,
    rimWeight: 10,
    pinsWeight: 15,
    lengthWithin: 0.1,
    lengthFalloff: 0.2,
    angleWithin: 10,
    angleFalloff: 30,
    rimCostPerStem: 0.5,
    helperStems: 2,
    helperMaxCm: 20,
  },
  spiral: { consistencyWeight: 0.6, spreadWeight: 0.4 },
} as const;

export type RuleState = 'pass' | 'nudge' | 'clash';

export function ruleState(score: number): RuleState {
  if (score >= RULES.states.pass) return 'pass';
  return score >= RULES.states.nudge ? 'nudge' : 'clash';
}
