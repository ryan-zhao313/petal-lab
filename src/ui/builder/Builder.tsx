import { useContext, useEffect, useMemo, useReducer, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { catalog } from '../../domain/catalog';
import { encodeGift } from '../../domain/gift';
import { scoreBouquet } from '../../domain/scoreBouquet';
import type { Bouquet, GradingRubric, ScorePart, ScoreReport } from '../../domain/types';
import { BarEnd } from '../barEnd';
import { GiftForm } from '../gift/GiftForm';
import { builderReducer, startBuilder, stemLimit } from './builderReducer';
import { ColorPicker } from './ColorPicker';
import { loadBouquet, saveBouquet } from './savedBouquet';
import { ScorePanel } from './ScorePanel';
import { Shelf } from './Shelf';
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
  /** Offers every flower, vase and wrapping on picture shelves. Leave out for tasks with their own short list of stems. */
  hasShelf?: boolean;
  /** Lessons and challenges keep each flower's usual color, because choosing between colors is part of the task. */
  canChangeColor?: boolean;
  /** False always begins from `start`, even when this slot has a saved bouquet. */
  isResumed?: boolean;
  /** Shown above the score, such as lesson steps. */
  renderGuide?: (report: ScoreReport, bouquet: Bouquet) => ReactNode;
}

export function Builder({ slot, rubric, start, stemIds, stock, hasShelf = false, canChangeColor = false, isResumed = true, renderGuide }: Props) {
  const [state, dispatch] = useReducer(builderReducer, null, () => startBuilder((isResumed && loadBouquet(slot)) || start));
  const [pointedPart, setPointedPart] = useState<ScorePart | null>(null);
  const [isGifting, setIsGifting] = useState(false);
  const barEnd = useContext(BarEnd);
  const { bouquet, selected } = state;
  const report = useMemo(() => scoreBouquet(bouquet, catalog, rubric), [bouquet, rubric]);
  const limit = stemLimit(bouquet.vaseId);
  const isEmpty = bouquet.stems.length === 0;

  useEffect(() => saveBouquet(slot, bouquet), [slot, bouquet]);

  return (
    <div className={hasShelf ? 'builder with-shelf' : 'builder'}>
      {barEnd &&
        createPortal(
          <>
            <p className="stem-count">
              {bouquet.stems.length} of {limit} stems
            </p>
            {!isEmpty && (
              <button type="button" className="button primary" onClick={() => setIsGifting(true)}>
                Send as a gift
              </button>
            )}
          </>,
          barEnd,
        )}
      <div className="workbench">
        <div className="stage-frame">
          {isEmpty && <p className="stage-hint">Pick a flower to start. Then drag its bloom to lean or trim it.</p>}
          {!isEmpty && (
            <p className="stage-score" aria-hidden="true">
              {report.total}
            </p>
          )}
          <Stage bouquet={bouquet} selected={selected} pointedRule={report.parts.find(({ part }) => part === pointedPart)} dispatch={dispatch} />
          {canChangeColor && <ColorPicker state={state} dispatch={dispatch} />}
        </div>
        <Toolbar state={state} dispatch={dispatch} />
      </div>
      {hasShelf ? (
        <Shelf bouquet={bouquet} dispatch={dispatch} />
      ) : (
        <StemTray stemIds={stemIds} stock={stock} used={bouquet.stems} isFull={bouquet.stems.length >= limit} onAdd={(stemId) => dispatch({ type: 'add', stemId })} />
      )}
      <div className="side">
        {isGifting && !isEmpty && <GiftForm bouquet={bouquet} onClose={() => setIsGifting(false)} />}
        {renderGuide?.(report, bouquet)}
        <ScorePanel bouquet={bouquet} report={report} passScore={rubric.passScore} onPoint={setPointedPart} />
        {!isEmpty && (
          <a className="recipe-link" href={`#/recipe/${encodeGift({ bouquet, to: '', from: '', note: '' })}`}>
            Get the recipe
          </a>
        )}
      </div>
    </div>
  );
}
