import { arrangeDome } from './arrange';
import { catalog } from './catalog';
import { scoreBouquet } from './scoreBouquet';
import type { Bouquet, ScoreReport } from './types';

const rubric = catalog.rubrics[0]!;

/** Adds whichever stem helps most, until the bouquet passes or nothing helps. */
export function findPassingBouquet(
  limits: Record<string, number>,
  vaseId: string | null,
  isDone: (report: ScoreReport, stemIds: readonly string[]) => boolean,
  maxStems = catalog.vases.find(({ id }) => id === vaseId)?.maxStems ?? 20,
): Bouquet | null {
  let chosen: string[] = [];
  while (chosen.length < maxStems) {
    const options = Object.keys(limits)
      .filter((id) => chosen.filter((used) => used === id).length < limits[id]!)
      .flatMap((id) => [
        [...chosen, id],
        [id, ...chosen],
      ])
      .map((ids) => ({ ids, report: scoreBouquet(arrangeDome(vaseId, ids), catalog, rubric) }));
    if (options.length === 0) break;
    const done = options.find(({ report, ids }) => isDone(report, ids));
    if (done) return arrangeDome(vaseId, done.ids);
    const top = options.reduce((a, b) => (b.report.total > a.report.total ? b : a));
    chosen = top.ids;
  }
  return null;
}
