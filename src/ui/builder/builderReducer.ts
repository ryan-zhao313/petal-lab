import { catalog } from '../../domain/catalog';
import { addStem } from '../../domain/arrange';
import { arrangeForMe } from '../../domain/arrangeForMe';
import type { Point } from '../../domain/geometry';
import { MAX_STEMS } from '../../domain/parseBouquet';
import { aimStem, cutStem, moveToVase, tiltStem } from '../../domain/placement';
import { ROWS, rowOf, type Row } from '../../domain/rows';
import type { Bouquet, GradingRubric, PlacedStem, Stock } from '../../domain/types';

const MAX_UNDO_STEPS = 100;

export interface BuilderState {
  bouquet: Bouquet;
  selected: number | null;
  past: Bouquet[];
  future: Bouquet[];
}

export type BuilderAction =
  | { type: 'add'; stemId: string; row?: Row }
  | { type: 'aim'; index: number; target: Point; isNewDrag: boolean }
  | { type: 'nudge'; tiltDeg?: number; lengthCm?: number }
  | { type: 'moveRow'; step: -1 | 1 }
  | { type: 'flipLean' }
  | { type: 'recolor'; colorId: string | undefined }
  | { type: 'remove' }
  | { type: 'select'; index: number | null }
  | { type: 'setVase'; vaseId: string | null }
  | { type: 'finish'; wrapId?: string; ribbonId?: string }
  /** Does the change and arranges the flowers after it, as one step to undo. */
  | { type: 'arranged'; change: BuilderAction; rubric: GradingRubric; stock?: Stock }
  | { type: 'load'; bouquet: Bouquet }
  | { type: 'undo' }
  | { type: 'redo' };

export const startBuilder = (bouquet: Bouquet): BuilderState => ({ bouquet, selected: null, past: [], future: [] });

export const findStem = (stemId: string) => catalog.stems.find(({ id }) => id === stemId);
export const findVase = (vaseId: string | null) => catalog.vases.find(({ id }) => id === vaseId) ?? null;
export const stemLimit = (vaseId: string | null) => findVase(vaseId)?.maxStems ?? MAX_STEMS;

export function builderReducer(state: BuilderState, action: BuilderAction): BuilderState {
  const { bouquet, selected, past, future } = state;
  const vase = findVase(bouquet.vaseId);

  const commit = (next: Bouquet, nextSelected = selected): BuilderState => ({
    bouquet: next,
    selected: nextSelected,
    past: [...past, bouquet].slice(-MAX_UNDO_STEPS),
    future: [],
  });
  /** Trimming the shortest stem or picking the same paper changes nothing, and Undo would seem broken if it counted. */
  const commitChange = (next: Bouquet) => (JSON.stringify(next) === JSON.stringify(bouquet) ? state : commit(next));
  const withStem = (index: number, stem: PlacedStem): Bouquet => ({ ...bouquet, stems: bouquet.stems.with(index, stem) });

  switch (action.type) {
    case 'add': {
      const stem = findStem(action.stemId);
      if (!stem || bouquet.stems.length >= stemLimit(bouquet.vaseId)) return state;
      return commit({ ...bouquet, stems: [...bouquet.stems, addStem(bouquet.stems, stem, vase, action.row)] }, bouquet.stems.length);
    }
    case 'aim': {
      const placed = bouquet.stems[action.index];
      const stem = placed && findStem(placed.stemId);
      if (!stem) return state;
      const next = withStem(action.index, aimStem(placed, stem, action.target, vase));
      return action.isNewDrag ? commit(next, action.index) : { ...state, bouquet: next };
    }
    case 'nudge': {
      const placed = selected === null ? undefined : bouquet.stems[selected];
      const stem = placed && findStem(placed.stemId);
      if (selected === null || !stem) return state;
      const tilted = tiltStem(placed, placed.tiltDeg + (action.tiltDeg ?? 0), vase);
      return commitChange(withStem(selected, cutStem(tilted, stem, placed.cutLengthCm + (action.lengthCm ?? 0))));
    }
    case 'moveRow': {
      const placed = selected === null ? undefined : bouquet.stems[selected];
      const stem = placed && findStem(placed.stemId);
      if (selected === null || !stem) return state;
      const place = Math.max(0, Math.min(ROWS.length - 1, ROWS.indexOf(rowOf(placed, stem)) + action.step));
      return commitChange(withStem(selected, { ...placed, row: ROWS[place]! }));
    }
    case 'flipLean': {
      const placed = selected === null ? undefined : bouquet.stems[selected];
      if (selected === null || !placed?.lean) return state;
      return commit(withStem(selected, { ...placed, lean: placed.lean === 'cw' ? 'ccw' : 'cw' }));
    }
    case 'recolor': {
      const placed = selected === null ? undefined : bouquet.stems[selected];
      if (selected === null || !placed) return state;
      const recolored = { ...placed };
      if (action.colorId) recolored.colorId = action.colorId;
      else delete recolored.colorId;
      return commitChange(withStem(selected, recolored));
    }
    case 'remove': {
      if (selected === null || !bouquet.stems[selected]) return state;
      const stems = bouquet.stems.toSpliced(selected, 1);
      return commit({ ...bouquet, stems }, stems.length === 0 ? null : Math.min(selected, stems.length - 1));
    }
    case 'select':
      return { ...state, selected: action.index };
    case 'setVase':
      if (action.vaseId === bouquet.vaseId || bouquet.stems.length > stemLimit(action.vaseId)) return state;
      return commit({ vaseId: action.vaseId, stems: moveToVase(bouquet.stems, findVase(action.vaseId)) });
    case 'finish': {
      const { wrapId, ribbonId } = action;
      const stems = bouquet.vaseId === null ? bouquet.stems : moveToVase(bouquet.stems, null);
      return commitChange({ vaseId: null, stems, ...(wrapId && { wrapId }), ...(ribbonId && { ribbonId }) });
    }
    case 'arranged': {
      const next = builderReducer(state, action.change);
      return next.bouquet === bouquet ? next : { ...next, bouquet: arrangeForMe(next.bouquet, action.rubric, action.stock) };
    }
    case 'load':
      return commit(action.bouquet, null);
    case 'undo': {
      const previous = past.at(-1);
      if (!previous) return state;
      return { bouquet: previous, selected: null, past: past.slice(0, -1), future: [bouquet, ...future] };
    }
    case 'redo': {
      const [next, ...rest] = future;
      if (!next) return state;
      return { bouquet: next, selected: null, past: [...past, bouquet], future: rest };
    }
  }
}
