export const STEM_ROLES = ['focal', 'secondary', 'filler', 'greenery'] as const;
export type StemRole = (typeof STEM_ROLES)[number];

export const SCORE_PARTS = ['proportion', 'balance', 'color', 'silhouette', 'spiral'] as const;
export type ScorePart = (typeof SCORE_PARTS)[number];

export type Range = readonly [min: number, max: number];

export interface StemAsset {
  id: string;
  name: string;
  role: StemRole;
  colorHex: string;
  headDiameterCm: number;
  /** Blooms or leaf clusters per stem. */
  headCount: number;
  stemDiameterMm: number;
  /** Shortest sensible cut. */
  minLengthCm: number;
  /** Length as bought. */
  maxLengthCm: number;
}

export interface VasePreset {
  id: string;
  name: string;
  heightCm: number;
  rimDiameterCm: number;
  maxStems: number;
  /** Tallest head above the rim, divided by vase height. */
  idealHeightRatio: Range;
}

export interface GradingRubric {
  id: string;
  /** Must total 100. */
  weights: Record<ScorePart, number>;
  /** Arrangement width divided by arrangement height. */
  idealWidthRatio: Range;
  /** Share of the bouquet's visual mass, from 0 to 1. */
  idealRoleShare: Record<StemRole, Range>;
  passScore: number;
}

export interface PlacedStem {
  stemId: string;
  /** Centimetres from the rim centre; positive is right. */
  rimX: number;
  /** Degrees from vertical; positive leans right. */
  tiltDeg: number;
  cutLengthCm: number;
  /** Set only on hand-tied bouquets. */
  lean?: 'cw' | 'ccw';
}

export interface Bouquet {
  /** Null means hand-tied, with no vase. */
  vaseId: string | null;
  /** In the order they were added. */
  stems: PlacedStem[];
}

export interface Catalog {
  stems: readonly StemAsset[];
  vases: readonly VasePreset[];
  rubrics: readonly GradingRubric[];
}

export interface ScoreReport {
  /** From 0 to 100. */
  total: number;
  parts: {
    part: ScorePart;
    /** From 0 to 1. */
    score: number;
    /** Share of the total, after leaving out parts that don't apply. */
    weight: number;
    tip: string | null;
  }[];
  /** Tip for the part that costs the most marks, or null when nothing needs fixing. */
  topTip: string | null;
}
