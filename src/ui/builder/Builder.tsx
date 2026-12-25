import { useContext, useEffect, useMemo, useReducer, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { catalog } from '../../domain/catalog';
import { arrangeForMe } from '../../domain/arrangeForMe';
import { bouquetLink } from '../../domain/gift';
import { ikebanaStyles } from '../../domain/ikebana';
import { scoreBouquet } from '../../domain/scoreBouquet';
import { scoreIkebana } from '../../domain/scoreIkebana';
import type { Row } from '../../domain/rows';
import type { Bouquet, GradingRubric, PartReport, ScoreReport, Stock } from '../../domain/types';
import { BarEnd } from '../barEnd';
import { Icon } from '../Icon';
import { PHONE, useMedia } from '../useMedia';
import { builderReducer, findVase, startBuilder, stemLimit, type BuilderAction } from './builderReducer';
import { ColorPicker } from './ColorPicker';
import { SchoolGuide } from './SchoolGuide';
import { forPhone } from './phoneTips';
import { loadBouquet, loadVisitBouquet, saveBouquet, saveVisitBouquet } from './savedBouquet';
import { ScorePanel } from './ScorePanel';
import { Shelf } from './Shelf';
import { RowPicker } from './RowPicker';
import { Stage } from './Stage';
import { StageTop } from './stageTop';
import { StemTray } from './StemTray';
import { History, Toolbar } from './Toolbar';

/** With fewer, every flower is easy to reach. */
const MIN_STEMS_FOR_ROWS = 4;
/** One or two flowers have no shape to improve. */
const MIN_STEMS_TO_ARRANGE = 3;

interface Props {
  /** Names the saved copy, so each mode keeps its own bouquet. Leave out to keep it only for this visit to the page. */
  slot?: string;
  rubric: GradingRubric;
  start: Bouquet;
  stemIds?: readonly string[];
  stock?: Stock;
  /** Offers every flower, vase and wrapping on picture shelves. Leave out for tasks with their own short list of stems. */
  hasShelf?: boolean;
  /** Lessons and challenges keep each flower's usual color, because choosing between colors is part of the task. */
  canChangeColor?: boolean;
  /** The ikebana shape to begin with, for a bowl with a pin holder. */
  startStyleId?: string;
  /** Shown above the score, such as lesson steps. `restart` empties the bench, and Undo brings it back. */
  renderGuide?: (report: ScoreReport, bouquet: Bouquet, restart: () => void) => ReactNode;
  /** True when the guide gives its own tips, so the coach does not give a second, different one. */
  guideGivesTips?: boolean;
}

export function Builder({
  slot,
  rubric,
  start,
  stemIds,
  stock,
  hasShelf = false,
  canChangeColor = false,
  startStyleId = ikebanaStyles[0]!.id,
  renderGuide,
  guideGivesTips = false,
}: Props) {
  const [state, change] = useReducer(builderReducer, null, () => startBuilder((slot ? loadBouquet(slot) : loadVisitBouquet()) ?? start));
  const [pointedPart, setPointedPart] = useState<PartReport['part'] | null>(null);
  const [row, setRow] = useState<Row | null>(null);
  const barEnd = useContext(BarEnd);
  const { bouquet, selected } = state;
  const [styleId, setStyleId] = useState(startStyleId);
  const style = findVase(bouquet.vaseId)?.pins && ikebanaStyles.find(({ id }) => id === styleId);
  const fullReport = useMemo(() => (style ? scoreIkebana(bouquet, style) : scoreBouquet(bouquet, catalog, rubric, stock)), [bouquet, rubric, stock, style]);
  const limit = stemLimit(bouquet.vaseId);
  const isEmpty = bouquet.stems.length === 0;

  const isPhone = useMedia(PHONE);
  const [stageTop, setStageTop] = useState<HTMLElement | null>(null);
  /** A lesson teaches where to put each flower and a bowl has its own lines, so those are never arranged for the player. */
  const isArrangedForPlayer = isPhone && !style && !guideGivesTips;
  const canArrange = isArrangedForPlayer && bouquet.stems.length >= MIN_STEMS_TO_ARRANGE;
  /** The bouquet as the button left it. Pressing it again would change nothing. */
  const [arranged, setArranged] = useState<Bouquet | null>(null);
  const isArranged = canArrange && arranged === bouquet;
  const report = useMemo(() => (canArrange ? forPhone(fullReport, isArranged) : fullReport), [fullReport, canArrange, isArranged]);

  function dispatch(action: BuilderAction) {
    if (action.type === 'add') return change({ ...action, row: row ?? undefined });
    // The flower could leave the row on show, and undo can empty it.
    if (action.type !== 'aim' && action.type !== 'nudge' && action.type !== 'select' && action.type !== 'recolor') setRow(null);
    change(action);
  }

  function arrange() {
    const next = arrangeForMe(bouquet, rubric, stock);
    setArranged(next);
    dispatch(next === bouquet ? { type: 'select', index: null } : { type: 'load', bouquet: next });
  }

  useEffect(() => (slot ? saveBouquet(slot, bouquet) : saveVisitBouquet(bouquet)), [slot, bouquet]);

  return (
    <div className={hasShelf ? 'builder with-shelf' : 'builder'}>
      {barEnd &&
        createPortal(
          <p className="stem-count">
            {bouquet.stems.length} of {limit} stems
          </p>,
          barEnd,
        )}
      <div className="workbench">
        <div className="stage-stick">
          <div ref={setStageTop} />
          <div className="stage-frame">
            {isEmpty && (
              <p className={style ? 'stage-hint beside-lines' : 'stage-hint'}>
                {style
                  ? 'Pick a branch, then drag its tip onto a dotted line.'
                  : isPhone
                    ? 'Pick a flower to start.'
                    : 'Pick a flower to start. Then drag its bloom to lean or trim it.'}
              </p>
            )}
            {!isEmpty && (
              <p className="stage-score" aria-hidden="true">
                Score <strong>{report.total}</strong>
              </p>
            )}
            <Stage
              bouquet={bouquet}
              selected={selected}
              pointedRule={report.parts.find(({ part }) => part === pointedPart)}
              style={style}
              row={row}
              canDrag={!isPhone || Boolean(style)}
              dispatch={dispatch}
            />
            <History state={state} dispatch={dispatch} />
            {bouquet.stems.length >= MIN_STEMS_FOR_ROWS && !style && !isPhone && <RowPicker bouquet={bouquet} row={row} onChange={setRow} />}
            {canArrange && (
              <button type="button" className="arrange" disabled={isArranged} onClick={arrange}>
                {isArranged && <Icon name="check" />}
                {isArranged ? 'Arranged' : 'Arrange for me'}
              </button>
            )}
            {canChangeColor && !isPhone && <ColorPicker state={state} dispatch={dispatch} />}
          </div>
          <Toolbar state={state} isPhone={isPhone} canLean={!isArrangedForPlayer} dispatch={dispatch}>
            {canChangeColor && isPhone && <ColorPicker state={state} dispatch={dispatch} />}
          </Toolbar>
        </div>
      </div>
      {hasShelf ? (
        <Shelf bouquet={bouquet} dispatch={dispatch} />
      ) : (
        <StemTray
          stemIds={stemIds}
          stock={stock}
          used={bouquet.stems}
          isFull={bouquet.stems.length >= limit}
          onAdd={(stemId) => dispatch({ type: 'add', stemId })}
        />
      )}
      {/* Focusable, so a keyboard can scroll it on a short window. */}
      <div className="side" tabIndex={0}>
        {style && <SchoolGuide bouquet={bouquet} style={style} isGoodEnough={report.total >= rubric.passScore} onChange={setStyleId} />}
        <StageTop value={stageTop}>{renderGuide?.(report, bouquet, () => dispatch({ type: 'load', bouquet: start }))}</StageTop>
        <ScorePanel bouquet={bouquet} report={report} passScore={rubric.passScore} hasTip={!guideGivesTips} onPoint={setPointedPart} />
        {!isEmpty && (
          <a className="button recipe-link" href={bouquetLink('recipe', bouquet)}>
            See what to buy
          </a>
        )}
      </div>
    </div>
  );
}
