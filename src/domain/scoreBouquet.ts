import { buildReport, type Grade } from './buildReport';
import { band, placeHeads, type PlacedHead } from './geometry';
import { RULES, ruleState } from './rules';
import { scoreBalance } from './scoreBalance';
import { scoreColor } from './scoreColor';
import { scoreProportion } from './scoreProportion';
import { scoreSilhouette } from './scoreSilhouette';
import { mainLean, scoreSpiral } from './scoreSpiral';
import {
  STEM_ROLES,
  type Bouquet,
  type Catalog,
  type GradingRubric,
  type Range,
  type ScorePart,
  type ScoreReport,
  type StemAsset,
  type StemRole,
  type Stock,
  type VasePreset,
} from './types';

/** A hand-tied bouquet has no vase, so its handle below the tie takes the vase's place. */
export const HAND_TIED_HANDLE: Pick<VasePreset, 'heightCm' | 'idealHeightRatio' | 'idealWidthRatio'> = {
  heightCm: 16,
  idealHeightRatio: [1.3, 1.9],
  idealWidthRatio: [0.8, 1.2],
};

const ROLE_WORDS: Record<StemRole, string> = { focal: 'big flowers', secondary: 'medium flowers', filler: 'small flowers', greenery: 'leaves' };

const STARTING_STEMS = 5;

/** With only a few stems in, the mix and the outline are unfinished rather than wrong. */
export function isJustStarted({ stems, vaseId }: Bouquet, catalog: Catalog): boolean {
  return stems.length < stemsToStart(vaseId, catalog);
}

/** A bottle for four stems looks finished with three. */
function stemsToStart(vaseId: string | null, catalog: Catalog): number {
  const room = catalog.vases.find(({ id }) => id === vaseId)?.maxStems ?? Infinity;
  return Math.min(STARTING_STEMS, Math.round(room * 0.7));
}

const roundToTenth = (value: number) => Math.round(value * 10) / 10;

/** Splits the whole bouquet between the jobs the player has stems for, so nobody loses points for flowers they cannot get. */
function shareForStock(ideal: GradingRubric['idealRoleShare'], owned: readonly StemRole[]): GradingRubric['idealRoleShare'] {
  // One kind of flower on its own is a real lack of variety, so it keeps the usual target.
  if (owned.length < 2) return ideal;
  const total = owned.reduce((sum, role) => sum + (ideal[role][0] + ideal[role][1]) / 2, 0);
  const shareOf = (role: StemRole): Range => (owned.includes(role) ? [ideal[role][0] / total, ideal[role][1] / total] : [0, 0]);
  return { focal: shareOf('focal'), secondary: shareOf('secondary'), filler: shareOf('filler'), greenery: shareOf('greenery') };
}

/** `stock` is how many of each stem the player has. Leave it out when every flower is on offer. */
export function scoreBouquet(bouquet: Bouquet, catalog: Catalog, rubric: GradingRubric, stock?: Stock): ScoreReport {
  const vase = catalog.vases.find(({ id }) => id === bouquet.vaseId);
  const base = vase ?? HAND_TIED_HANDLE;
  const heads = placeHeads(bouquet.stems, catalog.stems, base.heightCm);
  if (heads.length === 0) return { total: 0, parts: [], topTip: 'Add your first stem.' };

  const rolesWith = (count: (stem: StemAsset) => number) => STEM_ROLES.filter((role) => catalog.stems.some((stem) => stem.role === role && count(stem) > 0));
  const ownedRoles = rolesWith(({ id }) => (stock ? (stock[id] ?? 0) : 1));
  const rolesLeft = rolesWith(({ id }) => (stock ? (stock[id] ?? 0) - bouquet.stems.filter(({ stemId }) => stemId === id).length : 1));
  const idealRoleShare = stock ? shareForStock(rubric.idealRoleShare, ownedRoles) : rubric.idealRoleShare;

  const results: Partial<Record<ScorePart, Grade>> = {
    proportion: gradeProportion(),
    balance: gradeBalance(),
    color: gradeColor(),
    silhouette: gradeSilhouette(),
  };
  if (bouquet.vaseId === null) results.spiral = gradeSpiral();

  const report = buildReport(results, rubric.weights);
  // Two good stems are not a bouquet yet, so the score grows with each of the first few.
  const started = Math.min(1, heads.length / stemsToStart(bouquet.vaseId, catalog));
  return { ...report, total: Math.round(report.total * started) };

  function indexesWhere(isMatch: (head: PlacedHead, index: number) => boolean): number[] {
    return heads.flatMap((head, index) => (isMatch(head, index) ? [index] : []));
  }

  function gradeProportion() {
    const { idealHeightRatio, idealWidthRatio, heightCm } = base;
    const result = scoreProportion(heads, heightCm, idealHeightRatio, idealWidthRatio);
    const topOf = ({ y, stem }: PlacedHead) => y + stem.headDiameterCm / 2;
    const reachOf = ({ x, stem }: PlacedHead) => Math.abs(x) + stem.headDiameterCm / 2;
    const isHeightRight = band(result.heightRatio, idealHeightRatio, RULES.proportion.heightFalloff) === 1;
    const measure = isHeightRight && result.score < 1 ? reachOf : topOf;
    const areFlowersTooWide = measure === reachOf && result.widthRatio > idealWidthRatio[1] && !result.areLeavesWidest;
    const measured = heads.filter(({ stem }) => !areFlowersTooWide || stem.role !== 'greenery');
    const most = Math.max(...measured.map(measure));
    return {
      score: result.score,
      tip: proportionTip(result, heads, bouquet.vaseId === null, heightCm, idealHeightRatio, idealWidthRatio, heads.length < 3 && rolesLeft.length > 0),
      stems: indexesWhere((head) => measured.includes(head) && measure(head) > most - 1),
    };
  }

  function gradeBalance() {
    const { score, shares } = scoreBalance(heads, idealRoleShare);
    const missing = (role: StemRole) => idealRoleShare[role][0] - shares[role];
    const needed = STEM_ROLES.reduce((most, next) => (missing(next) > missing(most) ? next : most));
    const largest = STEM_ROLES.reduce((most, next) => (shares[next] > shares[most] ? next : most));
    return {
      score,
      tip: balanceTip(needed, largest, shares[needed] === 0),
      // With none of a role there is nothing to point at, so point at the role that takes up its room.
      stems: indexesWhere(({ stem }) => stem.role === (shares[needed] === 0 ? largest : needed)),
    };
  }

  /** Always says what to add, because nobody wants to pull out the flower they just chose. */
  function balanceTip(needed: StemRole, largest: StemRole, hasNone: boolean) {
    if (ownedRoles.length === 1) return `Your bunches hold only ${ROLE_WORDS[ownedRoles[0]!]}. Tap Change bunches to mix in something else.`;
    if (!rolesLeft.includes(needed)) return `That was the last of your ${ROLE_WORDS[needed]}. For more, tap Change bunches.`;
    if (vase && heads.length >= vase.maxStems) return `The vase is full. Swap one or two ${ROLE_WORDS[largest]} for ${ROLE_WORDS[needed]}.`;
    if (needed === 'focal' && hasNone) return 'Add one big flower.';
    if (heads.length <= 2) return `Now add a few ${ROLE_WORDS[needed]} around ${heads.length === 1 ? 'it' : 'them'}.`;
    return hasNone
      ? `Next, add a few ${ROLE_WORDS[needed]}. There are none yet.`
      : `Add a few more ${ROLE_WORDS[needed]} to go with the ${ROLE_WORDS[largest]}.`;
  }

  function gradeColor() {
    const { score, outlier } = scoreColor(heads);
    return {
      score,
      tip: `${outlier} pulls away from the other colors. ${stock ? "Try the bouquet without it. You don't have to use every stem." : 'Swap it for a closer shade, or for white.'}`,
      stems: indexesWhere(({ stem }) => (outlier && ruleState(score) !== 'pass' ? stem.name === outlier : stem.role !== 'greenery')),
    };
  }

  function gradeSilhouette() {
    const { score, symmetry, coverage, layers, hidden, heavySide } = scoreSilhouette(heads);
    const { symmetryWeight, coverageWeight, layersWeight } = RULES.silhouette;
    const isBloom = ({ stem }: PlacedHead) => stem.role !== 'greenery';
    const costs = {
      hidden: hidden.length / heads.length,
      uneven: symmetryWeight * (1 - symmetry),
      gaps: coverageWeight * (1 - coverage),
      level: layersWeight * (1 - layers),
    };
    const worst = Math.max(...Object.values(costs));
    if (worst === 0) return { score, tip: null, stems: indexesWhere(isBloom) };
    if (costs.hidden === worst) {
      const subject = hidden.length === 1 ? '1 bloom is' : `${hidden.length} blooms are`;
      const isCrowded = hidden.length / heads.filter(isBloom).length > 0.25;
      const fix = isCrowded ? 'The bunch is too crowded: take a stem or two out, or lean them apart.' : 'Lean them apart, or cut them to different heights.';
      return { score, tip: `${subject} hidden behind others. ${fix}`, stems: hidden };
    }
    if (costs.uneven === worst) {
      const lightSide = heavySide === 'left' ? 'right' : 'left';
      return {
        score,
        tip:
          isJustStarted(bouquet, catalog) && rolesLeft.length > 0
            ? `Put the next flower on the ${lightSide} side, to even it out.`
            : `The ${heavySide} side is heavier. Move a flower to the ${lightSide}.`,
        stems: indexesWhere(({ x }) => (heavySide === 'left' ? x < 0 : x > 0)),
      };
    }
    if (costs.gaps === worst)
      return { score, tip: 'There are gaps in the outline. Fan the stems out so each fills its own space.', stems: indexesWhere(() => true) };
    return { score, tip: 'The flowers all stand level. Keep one tall, and trim the outer ones a few centimeters shorter.', stems: indexesWhere(isBloom) };
  }

  function gradeSpiral() {
    const leans = bouquet.stems.map(({ lean }) => lean ?? 'cw');
    const { score, crossedCount } = scoreSpiral(leans);
    const verb = crossedCount === 1 ? 'leans' : 'lean';
    const main = mainLean(leans);
    return {
      score,
      tip: `${crossedCount} of ${bouquet.stems.length} stems ${verb} the other way. Select a circled stem and press Flip, so they all spiral one way.`,
      stems: indexesWhere((_, index) => crossedCount === 0 || leans[index] !== main),
    };
  }
}

/** Compares rounded values, so a bouquet a few millimeters off is not called too tall. */
function proportionTip(
  { heightRatio, widthRatio, areLeavesWidest }: ReturnType<typeof scoreProportion>,
  heads: readonly PlacedHead[],
  isHandTied: boolean,
  baseHeightCm: number,
  [minHeight, maxHeight]: Range,
  [minWidth, maxWidth]: Range,
  shouldAddMore: boolean,
): string | null {
  const height = roundToTenth(heightRatio);
  const width = roundToTenth(widthRatio);

  if (height > maxHeight) {
    const tooTall = heads.filter(({ y, stem }) => roundToTenth((y + stem.headDiameterCm / 2) / baseHeightCm) > maxHeight).length;
    const cm = Math.ceil((heightRatio - maxHeight) * baseHeightCm);
    return `Too tall for ${isHandTied ? 'the handle' : 'this vase'}. ${tooTall === 1 ? `Trim the tallest stem by about ${cm} cm.` : `Trim ${tooTall === heads.length ? `all ${tooTall} stems` : `the ${tooTall} tallest stems`}, by up to ${cm} cm.`}`;
  }
  if (height < minHeight) {
    const missingCm = Math.ceil((minHeight - heightRatio) * baseHeightCm);
    return `A little short for ${isHandTied ? 'the handle' : 'this vase'}. Make the tallest stem about ${missingCm} cm longer.`;
  }
  if (width < minWidth)
    return shouldAddMore ? 'A good height. Add more flowers on both sides to make it wider.' : 'A little narrow. Lean the outer stems further out.';
  if (width > maxWidth)
    return areLeavesWidest ? 'The leaves reach very far out. Lean them in, or trim them.' : 'The flowers spread very wide. Lean the outer ones in.';
  return null;
}
