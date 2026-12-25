import type { PartReport, ScoreReport } from '../../domain/types';

/** Rules about where flowers stand. On a phone the Arrange button takes care of them. */
const SHAPE_RULES: readonly PartReport['part'][] = ['proportion', 'silhouette', 'spiral'];

/** Phones have no way to lean or move a flower, so a tip may not ask for it. */
export function forPhone(report: ScoreReport, isArranged: boolean): ScoreReport {
  const tip = isArranged
    ? 'This is the best shape for these flowers. Add another, or take one out.'
    : 'Tap Arrange for me, and the flowers find a better shape.';
  const isShapeTip = report.parts.some((part) => SHAPE_RULES.includes(part.part) && part.tip === report.topTip);
  return {
    ...report,
    topTip: report.topTip && isShapeTip ? tip : report.topTip,
    parts: report.parts.map((part) => (part.tip && SHAPE_RULES.includes(part.part) ? { ...part, tip } : part)),
  };
}
