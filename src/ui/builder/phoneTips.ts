import type { PartReport, ScoreReport } from '../../domain/types';

/** Rules about where flowers stand. On a phone the flowers find their own places. */
const SHAPE_RULES: readonly PartReport['part'][] = ['proportion', 'silhouette', 'spiral'];

/** The report without the rules a player on a phone can do nothing about. What is left is about which flowers to choose. */
export function forPhone(report: ScoreReport): ScoreReport {
  const parts = report.parts.filter(({ part }) => !SHAPE_RULES.includes(part));
  const costliest = parts.filter(({ tip }) => tip).toSorted((a, b) => (1 - b.score) * b.weight - (1 - a.score) * a.weight)[0];
  return { ...report, parts, topTip: costliest?.tip ?? (report.topTip && 'Add another flower, or take one out.') };
}
