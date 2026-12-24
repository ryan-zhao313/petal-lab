/** How many of each stem the player has, by stem id. */
export type Stock = Readonly<Record<string, number>>;

export const STEM_ROLES = ['focal', 'secondary', 'filler', 'greenery'] as const;
export type StemRole = (typeof STEM_ROLES)[number];

export const SCORE_PARTS = ['proportion', 'balance', 'color', 'silhouette', 'spiral'] as const;
export type ScorePart = (typeof SCORE_PARTS)[number];

/** Ikebana is judged on its own terms, so these never mix with the bouquet parts. */
export const IKEBANA_PARTS = ['length', 'angle', 'rim', 'pins'] as const;
export type IkebanaPart = (typeof IKEBANA_PARTS)[number];

export type Range = readonly [min: number, max: number];

export interface StemColor {
  id: string;
  name: string;
  hex: string;
}

export interface StemAsset {
  id: string;
  name: string;
  role: StemRole;
  colorHex: string;
  /** Other colors it is sold in, besides `colorHex`. */
  otherColors?: readonly StemColor[];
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
  /** Arrangement width divided by arrangement height. */
  idealWidthRatio: Range;
  /** A pin holder, for ikebana. `x` is where it stands from the middle, and `depthCm` is how far its pins sit below the rim. */
  pins?: { x: number; depthCm: number };
}

export interface GradingRubric {
  id: string;
  /** Must total 100. */
  weights: Record<ScorePart, number>;
  /** Share of the bouquet's visual mass, from 0 to 1. */
  idealRoleShare: Record<StemRole, Range>;
  passScore: number;
}

export interface PlacedStem {
  stemId: string;
  /** One of the stem's `otherColors`. Left out for its usual color. */
  colorId?: string;
  /** Centimeters from the rim centre; positive is right. */
  rimX: number;
  /** Degrees from vertical; positive leans right. */
  tiltDeg: number;
  cutLengthCm: number;
  /** Set only on hand-tied bouquets. */
  lean?: 'cw' | 'ccw';
  /** Set when the player moves it. Left out, `rowOf` gives the usual row for its kind. */
  row?: 'back' | 'middle' | 'front';
}

export interface Bouquet {
  /** Null means hand-tied, with no vase. */
  vaseId: string | null;
  /** In the order they were added. */
  stems: PlacedStem[];
  /** One of `wraps`. Only for hand-tied bouquets, and left out for no paper. */
  wrapId?: string;
  /** One of `ribbons`. Left out for the usual one. */
  ribbonId?: string;
}

export interface Catalog {
  stems: readonly StemAsset[];
  vases: readonly VasePreset[];
  rubrics: readonly GradingRubric[];
}

export interface PartReport {
  part: ScorePart | IkebanaPart;
  /** From 0 to 1. */
  score: number;
  /** Share of the total, after leaving out parts that don't apply. */
  weight: number;
  tip: string | null;
  /** Places in `bouquet.stems` of the stems this part is about: the ones to fix, or all it looked at when it passes. */
  stems: number[];
}

export interface ScoreReport {
  /** From 0 to 100. */
  total: number;
  parts: PartReport[];
  /** Tip for the part that costs the most marks, or null when nothing needs fixing. */
  topTip: string | null;
}
