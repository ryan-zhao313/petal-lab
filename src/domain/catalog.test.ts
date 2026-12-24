import { expect, test } from 'vitest';
import { catalog } from './catalog';
import { findCatalogProblems } from './findCatalogProblems';
import { STEM_ROLES, type Catalog, type GradingRubric, type StemAsset, type VasePreset } from './types';

const stem: StemAsset = {
  id: 'rose',
  name: 'Rose',
  role: 'focal',
  colorHex: '#d9778a',
  headDiameterCm: 7,
  headCount: 1,
  stemDiameterMm: 6,
  minLengthCm: 15,
  maxLengthCm: 50,
};
const vase: VasePreset = {
  id: 'cylinder',
  name: 'Cylinder',
  heightCm: 20,
  rimDiameterCm: 10,
  maxStems: 20,
  idealHeightRatio: [1.3, 1.7],
  idealWidthRatio: [0.8, 1.2],
};
const rubric: GradingRubric = {
  id: 'default',
  weights: { proportion: 25, balance: 25, color: 20, silhouette: 15, spiral: 15 },
  idealRoleShare: { focal: [0.25, 0.45], secondary: [0.15, 0.35], filler: [0.1, 0.25], greenery: [0.15, 0.35] },
  passScore: 70,
};
const valid: Catalog = { stems: [stem], vases: [vase], rubrics: [rubric] };

test('the shipped catalog has no problems', () => {
  expect(findCatalogProblems(catalog)).toEqual([]);
});

test('the shipped catalog has enough variety for the MVP', () => {
  expect(catalog.stems.length).toBeGreaterThanOrEqual(12);
  expect(new Set(catalog.stems.map((s) => s.role))).toEqual(new Set(STEM_ROLES));
  expect(catalog.vases.length).toBeGreaterThanOrEqual(4);
  expect(catalog.rubrics.map((r) => r.id)).toContain('default');
});

test.each<[string, Catalog, string]>([
  ['a repeated id', { ...valid, stems: [stem, stem] }, 'stem rose: id is used more than once'],
  ['a bad color', { ...valid, stems: [{ ...stem, colorHex: 'pink' }] }, 'stem rose: colorHex must look like #rrggbb'],
  ['a size of zero', { ...valid, stems: [{ ...stem, headDiameterCm: 0 }] }, 'stem rose: headDiameterCm must be above 0'],
  ['a size that is not a number', { ...valid, vases: [{ ...vase, heightCm: NaN }] }, 'vase cylinder: heightCm must be above 0'],
  ['a minimum cut above the bought length', { ...valid, stems: [{ ...stem, minLengthCm: 60 }] }, 'stem rose: minLengthCm is above maxLengthCm'],
  ['a backwards range', { ...valid, vases: [{ ...vase, idealHeightRatio: [1.7, 1.3] }] }, 'vase cylinder: idealHeightRatio is not a valid range'],
  ['weights that miss 100', { ...valid, rubrics: [{ ...rubric, weights: { ...rubric.weights, color: 10 } }] }, 'rubric default: weights total 90, not 100'],
  [
    'role shares that cannot total 1',
    { ...valid, rubrics: [{ ...rubric, idealRoleShare: { ...rubric.idealRoleShare, focal: [0.8, 0.9] } }] },
    'rubric default: idealRoleShare ranges cannot total 1',
  ],
])('reports %s', (_name, broken, problem) => {
  expect(findCatalogProblems(broken)).toEqual([problem]);
});
