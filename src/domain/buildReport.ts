import type { PartReport, ScoreReport } from './types';

export type Grade = Pick<PartReport, 'score' | 'tip' | 'stems'>;

const NO_TIP_ABOVE = 0.95;

/** Adds up the graded parts. Parts that were not graded leave their weight to the others. */
export function buildReport<Part extends PartReport['part']>(grades: Partial<Record<Part, Grade>>, weights: Record<Part, number>): ScoreReport {
  const graded = Object.entries(grades) as [Part, Grade][];
  const totalWeight = graded.reduce((sum, [part]) => sum + weights[part], 0);
  const parts = graded.map(([part, { score, tip, stems }]) => ({
    part,
    score,
    weight: (weights[part] / totalWeight) * 100,
    tip: score >= NO_TIP_ABOVE ? null : tip,
    stems,
  }));
  const costliest = parts.reduce((worst, part) => ((1 - part.score) * part.weight > (1 - worst.score) * worst.weight ? part : worst));

  return {
    total: Math.round(parts.reduce((sum, { score, weight }) => sum + score * weight, 0)),
    parts,
    topTip: costliest.tip,
  };
}
