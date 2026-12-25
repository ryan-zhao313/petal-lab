import { arrangeDome, BY_HAND } from './arrange';
import { catalog } from './catalog';
import { scoreBouquet } from './scoreBouquet';
import { STEM_ROLES, type Bouquet, type GradingRubric, type PlacedStem, type Stock } from './types';

/**
 * Stands the same flowers in the best shape we know for the vase. It gives back the bouquet it was given when none of
 * them scores higher, so pressing the button never makes a bouquet worse.
 */
export function arrangeForMe(bouquet: Bouquet, rubric: GradingRubric, stock?: Stock): Bouquet {
  const roleOf = ({ stemId }: PlacedStem) => STEM_ROLES.indexOf(catalog.stems.find(({ id }) => id === stemId)!.role);
  const asPicked = bouquet.stems.map(nameWithColor);
  const bigOnesFirst = bouquet.stems.toSorted((a, b) => roleOf(a) - roleOf(b)).map(nameWithColor);

  let best = { total: scoreBouquet(bouquet, catalog, rubric, stock).total, bouquet };
  for (const next of [
    arrangeDome(bouquet.vaseId, bigOnesFirst, BY_HAND),
    arrangeDome(bouquet.vaseId, asPicked, BY_HAND),
    arrangeDome(bouquet.vaseId, bigOnesFirst),
  ]) {
    const arranged = { ...bouquet, stems: next.stems };
    const { total } = scoreBouquet(arranged, catalog, rubric, stock);
    if (total > best.total) best = { total, bouquet: arranged };
  }
  return best.bouquet;
}

const nameWithColor = ({ stemId, colorId }: PlacedStem) => (colorId ? `${stemId}:${colorId}` : stemId);
