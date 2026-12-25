import { arrangeDome, BY_HAND } from './arrange';
import { catalog } from './catalog';
import { scoreBouquet } from './scoreBouquet';
import { STEM_ROLES, type Bouquet, type GradingRubric, type PlacedStem, type Stock } from './types';

/**
 * Stands the same flowers in the best shape we know for the vase. It gives back the bouquet it was given when none of
 * them scores higher, so arranging never makes a bouquet worse.
 */
export function arrangeForMe(bouquet: Bouquet, rubric: GradingRubric, stock?: Stock): Bouquet {
  const roleOf = (index: number) => STEM_ROLES.indexOf(catalog.stems.find(({ id }) => id === bouquet.stems[index]!.stemId)!.role);
  const asPicked = bouquet.stems.map((_, index) => index);
  const bigOnesFirst = asPicked.toSorted((a, b) => roleOf(a) - roleOf(b));

  let best = { total: scoreBouquet(bouquet, catalog, rubric, stock).total, bouquet };
  for (const [order, looseness] of [[bigOnesFirst, BY_HAND], [asPicked, BY_HAND], [bigOnesFirst]] as const) {
    const { stems } = arrangeDome(
      bouquet.vaseId,
      order.map((index) => nameWithColor(bouquet.stems[index]!)),
      looseness,
    );
    // Back in the order they were picked, so the chosen flower stays the chosen one.
    const arranged = { ...bouquet, stems: asPicked.map((index) => stems[order.indexOf(index)]!) };
    const { total } = scoreBouquet(arranged, catalog, rubric, stock);
    if (total > best.total) best = { total, bouquet: arranged };
  }
  return best.bouquet;
}

const nameWithColor = ({ stemId, colorId }: PlacedStem) => (colorId ? `${stemId}:${colorId}` : stemId);
