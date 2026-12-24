import { placeHeads } from './geometry';
import { scoreBalance } from './scoreBalance';
import { scoreColor } from './scoreColor';
import { scoreProportion } from './scoreProportion';
import { scoreSilhouette } from './scoreSilhouette';
import { scoreSpiral } from './scoreSpiral';
import {
  SCORE_PARTS,
  STEM_ROLES,
  type Bouquet,
  type Catalog,
  type GradingRubric,
  type Range,
  type ScorePart,
  type ScoreReport,
  type VasePreset,
} from './types';

/** A hand-tied bouquet has no vase, so its handle below the tie takes the vase's place. */
export const HAND_TIED_HANDLE: Pick<VasePreset, 'heightCm' | 'idealHeightRatio'> = {
  heightCm: 16,
  idealHeightRatio: [1.3, 1.9],
};

const NO_TIP_ABOVE = 0.98;

const percent = (share: number) => Math.round(share * 100);
const decimal = (value: number) => String(Math.round(value * 10) / 10);

export function scoreBouquet(bouquet: Bouquet, catalog: Catalog, rubric: GradingRubric): ScoreReport {
  const base = catalog.vases.find(({ id }) => id === bouquet.vaseId) ?? HAND_TIED_HANDLE;
  const heads = placeHeads(bouquet.stems, catalog.stems, base.heightCm);
  if (heads.length === 0) return { total: 0, parts: [], topTip: 'Add your first stem.' };

  const results: Partial<Record<ScorePart, { score: number; tip: string }>> = {
    proportion: gradeProportion(),
    balance: gradeBalance(),
    color: gradeColor(),
    silhouette: gradeSilhouette(),
  };
  if (bouquet.vaseId === null) results.spiral = gradeSpiral();

  const usedParts = SCORE_PARTS.filter((part) => results[part]);
  const totalWeight = usedParts.reduce((sum, part) => sum + rubric.weights[part], 0);
  const parts = usedParts.map((part) => {
    const { score, tip } = results[part]!;
    return {
      part,
      score,
      weight: (rubric.weights[part] / totalWeight) * 100,
      tip: score >= NO_TIP_ABOVE ? null : tip,
    };
  });
  const costliest = parts.reduce((worst, part) =>
    (1 - part.score) * part.weight > (1 - worst.score) * worst.weight ? part : worst,
  );

  return {
    total: Math.round(parts.reduce((sum, { score, weight }) => sum + score * weight, 0)),
    parts,
    topTip: costliest.tip,
  };

  function gradeProportion() {
    const { idealHeightRatio, heightCm } = base;
    const result = scoreProportion(heads, heightCm, idealHeightRatio, rubric.idealWidthRatio);
    return { score: result.score, tip: proportionTip(result, bouquet.vaseId === null, heightCm, idealHeightRatio, rubric.idealWidthRatio) };
  }

  function gradeBalance() {
    const { score, shares } = scoreBalance(heads, rubric.idealRoleShare);
    const shortfall = (role: (typeof STEM_ROLES)[number]) => {
      const [min, max] = rubric.idealRoleShare[role];
      return Math.max(min - shares[role], shares[role] - max);
    };
    const role = STEM_ROLES.reduce((worst, next) => (shortfall(next) > shortfall(worst) ? next : worst));
    const [min, max] = rubric.idealRoleShare[role];
    const label = { focal: 'Focal flowers make', secondary: 'Secondary flowers make', filler: 'Filler makes', greenery: 'Greenery makes' }[role];
    const action = shares[role] < min ? 'add some' : 'remove some, or add more of the rest';
    return {
      score,
      tip: `${label} up ${percent(shares[role])}% of the bouquet. Aim for ${percent(min)} to ${percent(max)}%: ${action}.`,
    };
  }

  function gradeColor() {
    const { score, outlier } = scoreColor(heads);
    return { score, tip: `${outlier} pulls away from the other colors. Swap it for a closer shade, or for white.` };
  }

  function gradeSilhouette() {
    const { score, symmetry, coverage, heavySide } = scoreSilhouette(heads);
    const unevenCostsMore = 0.6 * (1 - symmetry) >= 0.4 * (1 - coverage);
    const tip = unevenCostsMore
      ? `The ${heavySide} side is heavier. Move a flower to the ${heavySide === 'left' ? 'right' : 'left'}.`
      : 'There are gaps in the outline. Fan the stems out so each fills its own space.';
    return { score, tip };
  }

  function gradeSpiral() {
    const { score, crossedCount } = scoreSpiral(bouquet.stems.map(({ lean }) => lean ?? 'cw'));
    const verb = crossedCount === 1 ? 'leans' : 'lean';
    return {
      score,
      tip: `${crossedCount} of ${bouquet.stems.length} stems ${verb} the other way. Lean every stem in the same direction.`,
    };
  }
}

function proportionTip(
  { heightRatio, widthRatio }: { heightRatio: number; widthRatio: number },
  isHandTied: boolean,
  baseHeightCm: number,
  [minHeight, maxHeight]: Range,
  [minWidth, maxWidth]: Range,
): string {
  const aim = `Aim for ${decimal(minHeight)} to ${decimal(maxHeight)}`;
  const stands = `Your bouquet stands ${decimal(heightRatio)} times the ${isHandTied ? 'handle length' : 'vase height'}.`;
  if (heightRatio > maxHeight) {
    return `${stands} ${aim}: trim the tallest stem by about ${Math.ceil((heightRatio - maxHeight) * baseHeightCm)} cm.`;
  }
  if (heightRatio < minHeight) {
    return `${stands} ${aim}: use a stem about ${Math.ceil((minHeight - heightRatio) * baseHeightCm)} cm longer${isHandTied ? '' : ', or a shorter vase'}.`;
  }
  const width = `The bouquet is ${decimal(widthRatio)} times as wide as it is tall. Aim for ${decimal(minWidth)} to ${decimal(maxWidth)}`;
  return widthRatio < minWidth ? `${width}: lean the outer stems further out.` : `${width}: bring the outer stems in.`;
}
