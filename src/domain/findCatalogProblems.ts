import type { Catalog, Range } from './types';

const HEX_COLOR = /^#[0-9a-f]{6}$/i;

const isPositive = (value: number) => Number.isFinite(value) && value > 0;
const isValidRange = ([min, max]: Range) => Number.isFinite(min) && Number.isFinite(max) && min >= 0 && min <= max;
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

export function findCatalogProblems({ stems, vases, rubrics }: Catalog): string[] {
  return [
    ...findRepeatedIds('stem', stems),
    ...findRepeatedIds('vase', vases),
    ...findRepeatedIds('rubric', rubrics),

    ...stems.flatMap((stem) => {
      const problems = findNonPositive(stem, [
        'headDiameterCm',
        'headCount',
        'stemDiameterMm',
        'minLengthCm',
        'maxLengthCm',
      ]);
      if (!HEX_COLOR.test(stem.colorHex)) problems.push('colorHex must look like #rrggbb');
      for (const { id, hex } of stem.otherColors ?? []) {
        if (!HEX_COLOR.test(hex)) problems.push(`color ${id} must look like #rrggbb`);
      }
      if (stem.minLengthCm > stem.maxLengthCm) problems.push('minLengthCm is above maxLengthCm');
      return problems.map((problem) => `stem ${stem.id}: ${problem}`);
    }),

    ...vases.flatMap((vase) => {
      const problems = findNonPositive(vase, ['heightCm', 'rimDiameterCm', 'maxStems']);
      if (!isValidRange(vase.idealHeightRatio)) problems.push('idealHeightRatio is not a valid range');
      if (!isValidRange(vase.idealWidthRatio)) problems.push('idealWidthRatio is not a valid range');
      return problems.map((problem) => `vase ${vase.id}: ${problem}`);
    }),

    ...rubrics.flatMap((rubric) => {
      const problems: string[] = [];
      const totalWeight = sum(Object.values(rubric.weights));
      if (totalWeight !== 100) problems.push(`weights total ${totalWeight}, not 100`);

      const shares = Object.values(rubric.idealRoleShare);
      const canTotalOne = sum(shares.map(([min]) => min)) <= 1 && sum(shares.map(([, max]) => max)) >= 1;
      if (!shares.every(isValidRange)) problems.push('idealRoleShare has an invalid range');
      else if (!canTotalOne) problems.push('idealRoleShare ranges cannot total 1');
      return problems.map((problem) => `rubric ${rubric.id}: ${problem}`);
    }),
  ];
}

function findRepeatedIds(kind: string, items: readonly { id: string }[]): string[] {
  const ids = items.map((item) => item.id);
  const repeated = new Set(ids.filter((id, index) => ids.indexOf(id) !== index));
  return [...repeated].map((id) => `${kind} ${id}: id is used more than once`);
}

function findNonPositive<K extends string>(item: Record<K, number>, fields: K[]): string[] {
  return fields.filter((field) => !isPositive(item[field])).map((field) => `${field} must be above 0`);
}
