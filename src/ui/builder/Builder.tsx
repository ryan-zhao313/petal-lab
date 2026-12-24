import { useEffect, useMemo, useReducer, type ReactNode } from 'react';
import { catalog } from '../../domain/catalog';
import { scoreBouquet } from '../../domain/scoreBouquet';
import type { Bouquet, GradingRubric, ScoreReport } from '../../domain/types';
import { GiftForm } from '../gift/GiftForm';
import { builderReducer, startBuilder, stemLimit } from './builderReducer';
import { ColorPicker } from './ColorPicker';
import { loadBouquet, saveBouquet } from './savedBouquet';
import { ScorePanel } from './ScorePanel';
import { Stage } from './Stage';
import { StemTray, type Stock } from './StemTray';
import { Toolbar } from './Toolbar';

interface Props {
  /** Names the saved copy, so each mode keeps its own bouquet. */
  slot: string;
  rubric: GradingRubric;
  start: Bouquet;
  stemIds?: readonly string[];
  stock?: Stock;
  canChangeVase?: boolean;
  /** Lessons and challenges keep each flower's usual color, because choosing between colors is part of the task. */
  canChangeColor?: boolean;
  canFilterBySeason?: boolean;
  /** False always begins from `start`, even when this slot has a saved bouquet. */
  isResumed?: boolean;
  /** Shown above the score, such as lesson steps. */
  renderGuide?: (report: ScoreReport, bouquet: Bouquet) => ReactNode;
}

export function Builder({ slot, rubric, start, stemIds, stock, canChangeVase = true, canChangeColor = false, canFilterBySeason = false, isResumed = true, renderGuide }: Props) {
  const [state, dispatch] = useReducer(builderReducer, null, () => startBuilder((isResumed && loadBouquet(slot)) || start));
  const { bouquet, selected } = state;
  const report = useMemo(() => scoreBouquet(bouquet, catalog, rubric), [bouquet, rubric]);

  useEffect(() => saveBouquet(slot, bouquet), [slot, bouquet]);

  return (
    <div className="builder">
      <div className="workbench">
        <div className="stage-frame">
          {bouquet.stems.length === 0 && <p className="stage-hint">Pick a flower to start. Then drag its bloom to lean or trim the stem.</p>}
          <p className="stage-score" aria-hidden="true">
            {report.total}
          </p>
          <Stage bouquet={bouquet} selected={selected} dispatch={dispatch} />
          {canChangeColor && <ColorPicker state={state} dispatch={dispatch} />}
        </div>
        <Toolbar state={state} canChangeVase={canChangeVase} dispatch={dispatch} />
      </div>
      <StemTray
        stemIds={stemIds}
        stock={stock}
        canFilterBySeason={canFilterBySeason}
        used={bouquet.stems}
        isFull={bouquet.stems.length >= stemLimit(bouquet.vaseId)}
        onAdd={(stemId) => dispatch({ type: 'add', stemId })}
      />
      <div className="side">
        {renderGuide?.(report, bouquet)}
        <ScorePanel bouquet={bouquet} report={report} passScore={rubric.passScore} />
        <GiftForm bouquet={bouquet} />
      </div>
    </div>
  );
}
