import { useContext, useEffect, useMemo, useReducer, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { catalog } from '../../domain/catalog';
import { encodeGift } from '../../domain/gift';
import { ikebanaStyles } from '../../domain/ikebana';
import { scoreBouquet } from '../../domain/scoreBouquet';
import { scoreIkebana } from '../../domain/scoreIkebana';
import type { Row } from '../../domain/rows';
import type { Bouquet, GradingRubric, PartReport, ScoreReport, Stock } from '../../domain/types';
import { BarEnd } from '../barEnd';
import { GiftForm } from '../gift/GiftForm';
import { builderReducer, findVase, startBuilder, stemLimit, type BuilderAction } from './builderReducer';
import { ColorPicker } from './ColorPicker';
import { SchoolGuide } from './SchoolGuide';
import { loadBouquet, saveBouquet } from './savedBouquet';
import { ScorePanel } from './ScorePanel';
import { Shelf } from './Shelf';
import { RowPicker } from './RowPicker';
import { Stage } from './Stage';
import { StemTray } from './StemTray';
import { History, Toolbar } from './Toolbar';

/** With fewer, every flower is easy to reach. */
const MIN_STEMS_FOR_ROWS = 4;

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
  /** The ikebana shape to begin with, for a bowl with a pin holder. */
  startStyleId?: string;
  /** Shown above the score, such as lesson steps. `restart` empties the bench, and Undo brings it back. */
  renderGuide?: (report: ScoreReport, bouquet: Bouquet, restart: () => void) => ReactNode;
  /** True when the guide gives its own tips, so the coach does not give a second, different one. */
  guideGivesTips?: boolean;
}

export function Builder({ slot, rubric, start, stemIds, stock, hasShelf = false, canChangeColor = false, isResumed = true, startStyleId = ikebanaStyles[0]!.id, renderGuide, guideGivesTips = false }: Props) {
  const [state, change] = useReducer(builderReducer, null, () => startBuilder((isResumed && loadBouquet(slot)) || start));
  const [pointedPart, setPointedPart] = useState<PartReport['part'] | null>(null);
  const [row, setRow] = useState<Row | null>(null);
  const [isGifting, setIsGifting] = useState(false);
  const barEnd = useContext(BarEnd);
  const { bouquet, selected } = state;
  const [styleId, setStyleId] = useState(startStyleId);
  const style = findVase(bouquet.vaseId)?.pins && ikebanaStyles.find(({ id }) => id === styleId);
  const report = useMemo(() => (style ? scoreIkebana(bouquet, style) : scoreBouquet(bouquet, catalog, rubric, stock)), [bouquet, rubric, stock, style]);
  const limit = stemLimit(bouquet.vaseId);
  const isEmpty = bouquet.stems.length === 0;

  function dispatch(action: BuilderAction) {
    if (action.type === 'add') return change({ ...action, row: row ?? undefined });
    // The flower could leave the row on show, and undo can empty it.
    if (action.type !== 'aim' && action.type !== 'nudge' && action.type !== 'select' && action.type !== 'recolor') setRow(null);
    change(action);
  }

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
              <button type="button" className={renderGuide ? 'button' : 'button primary'} onClick={() => setIsGifting(true)}>
                Send as a gift
              </button>
            )}
          </>,
          barEnd,
        )}
      <div className="workbench">
        <div className="stage-frame">
          {isEmpty && <p className={style ? 'stage-hint beside-lines' : 'stage-hint'}>{style ? 'Pick a branch, then drag its tip onto a dotted line.' : 'Pick a flower to start. Then drag its bloom to lean or trim it.'}</p>}
          {!isEmpty && (
            <p className="stage-score" aria-hidden="true">
              Score <strong>{report.total}</strong>
            </p>
          )}
          <Stage bouquet={bouquet} selected={selected} pointedRule={report.parts.find(({ part }) => part === pointedPart)} style={style} row={row} dispatch={dispatch} />
          <History state={state} dispatch={dispatch} />
          {bouquet.stems.length >= MIN_STEMS_FOR_ROWS && !style && <RowPicker bouquet={bouquet} row={row} onChange={setRow} />}
          {canChangeColor && <ColorPicker state={state} dispatch={dispatch} />}
        </div>
        <Toolbar state={state} dispatch={dispatch} />
      </div>
      {hasShelf ? (
        <Shelf bouquet={bouquet} dispatch={dispatch} />
      ) : (
        <StemTray stemIds={stemIds} stock={stock} used={bouquet.stems} isFull={bouquet.stems.length >= limit} onAdd={(stemId) => dispatch({ type: 'add', stemId })} />
      )}
      {/* Focusable, so a keyboard can scroll it on a short window. */}
      <div className="side" tabIndex={0}>
        {isGifting && !isEmpty && <GiftForm bouquet={bouquet} onClose={() => setIsGifting(false)} />}
        {style && <SchoolGuide bouquet={bouquet} style={style} isGoodEnough={report.total >= rubric.passScore} onChange={setStyleId} />}
        {renderGuide?.(report, bouquet, () => dispatch({ type: 'load', bouquet: start }))}
        <ScorePanel bouquet={bouquet} report={report} passScore={rubric.passScore} hasTip={!guideGivesTips} onPoint={setPointedPart} />
        {!isEmpty && (
          <a className="button recipe-link" href={`#/recipe/${encodeGift({ bouquet, to: '', from: '', note: '' })}`}>
            See what to buy
          </a>
        )}
      </div>
    </div>
  );
}
