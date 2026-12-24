import { useRef, type KeyboardEvent, type PointerEvent } from 'react';
import type { Point } from '../../domain/geometry';
import { headPosition } from '../../domain/geometry';
import type { IkebanaStyle } from '../../domain/ikebana';
import { stemDepthCm } from '../../domain/placement';
import { HAND_TIED_HANDLE } from '../../domain/scoreBouquet';
import { mainLean } from '../../domain/scoreSpiral';
import type { Bouquet, PartReport, PlacedStem, Range, StemAsset } from '../../domain/types';
import { BouquetScene, describeBouquet, stageViewBox } from '../drawing/BouquetDrawing';
import { findVase, type BuilderAction } from './builderReducer';
import { SchoolLines } from './SchoolLines';

const DRAG_THRESHOLD_PX = 4;
/** Keeps small blooms easy to grab on a touch screen. */
const MIN_GRAB_RADIUS_CM = 3;

interface Props {
  bouquet: Bouquet;
  selected: number | null;
  /** The rule being pointed at. Its stems stay bright and the rest fade. */
  pointedRule?: PartReport;
  /** The ikebana shape to draw behind the stems. */
  style?: IkebanaStyle;
  dispatch: (action: BuilderAction) => void;
}

interface Drag {
  index: number;
  startX: number;
  startY: number;
  grabOffset: Point;
  hasMoved: boolean;
}

function describeStem(placed: PlacedStem, stem: StemAsset, isCrossed: boolean): string {
  const tilt = Math.round(Math.abs(placed.tiltDeg));
  const lean = tilt === 0 ? 'upright' : `leaning ${tilt} degrees ${placed.tiltDeg < 0 ? 'left' : 'right'}`;
  return `${stem.name}, ${lean}, ${Math.round(placed.cutLengthCm)} cm long${isCrossed ? ', crossed' : ''}`;
}

/** Where the tallest bloom should reach, drawn on the stage while the height rule is pointed at. */
function HeightBand({ heightCm, range: [low, high] }: { heightCm: number; range: Range }) {
  const [bottom, top] = [-low * heightCm, -high * heightCm];
  return (
    <g className="height-band">
      <rect x={-300} y={top} width={600} height={bottom - top} />
      <path d={`M-300 ${top}H300M-300 ${bottom}H300`} />
      <text x={-40} y={top - 1}>
        The tallest bloom belongs here
      </text>
    </g>
  );
}

export function Stage({ bouquet, selected, pointedRule, style, dispatch }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const dragRef = useRef<Drag | null>(null);
  const base = findVase(bouquet.vaseId) ?? HAND_TIED_HANDLE;
  const baseHeightCm = base.heightCm;
  const depthCm = stemDepthCm(findVase(bouquet.vaseId));

  const main = mainLean(bouquet.stems.flatMap(({ lean }) => lean ?? []));

  function toCentimeters(event: PointerEvent): Point {
    const matrix = svgRef.current!.getScreenCTM()!.inverse();
    const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix);
    return { x, y: -y };
  }

  function startDrag(event: PointerEvent, index: number, placed: PlacedStem) {
    if (event.button !== 0) return;
    const pointer = toCentimeters(event);
    const head = headPosition(placed, depthCm);
    dragRef.current = {
      index,
      startX: event.clientX,
      startY: event.clientY,
      grabOffset: { x: head.x - pointer.x, y: head.y - pointer.y },
      hasMoved: false,
    };
    svgRef.current!.setPointerCapture(event.pointerId);
    dispatch({ type: 'select', index });
  }

  function continueDrag(event: PointerEvent) {
    const drag = dragRef.current;
    if (!drag) return;
    const isNewDrag = !drag.hasMoved;
    if (isNewDrag && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < DRAG_THRESHOLD_PX) return;

    drag.hasMoved = true;
    const pointer = toCentimeters(event);
    const target = { x: pointer.x + drag.grabOffset.x, y: pointer.y + drag.grabOffset.y };
    dispatch({ type: 'aim', index: drag.index, target, isNewDrag });
  }

  function endDrag() {
    dragRef.current = null;
  }

  function handleKey(event: KeyboardEvent) {
    const step = event.shiftKey ? 3 : 1;
    const actions: Record<string, BuilderAction> = {
      ArrowLeft: { type: 'nudge', tiltDeg: -3 * step },
      ArrowRight: { type: 'nudge', tiltDeg: 3 * step },
      ArrowUp: { type: 'nudge', lengthCm: step },
      ArrowDown: { type: 'nudge', lengthCm: -step },
      Delete: { type: 'remove' },
      Backspace: { type: 'remove' },
    };
    const action = actions[event.key];
    if (!action) return;
    event.preventDefault();
    dispatch(action);
    if (action.type === 'remove') {
      requestAnimationFrame(() => svgRef.current?.querySelector<SVGGElement>('[aria-pressed="true"]')?.focus());
    }
  }

  return (
    <svg
      ref={svgRef}
      className="stage"
      viewBox={stageViewBox(baseHeightCm)}
      role="group"
      aria-label={describeBouquet(bouquet)}
      onPointerDown={(event) => {
        if (!(event.target as Element).closest('.stem')) dispatch({ type: 'select', index: null });
      }}
      onPointerMove={continueDrag}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      <rect className="stage-table" x={-300} y={baseHeightCm} width={600} height={300} />
      {pointedRule?.part === 'proportion' && <HeightBand heightCm={baseHeightCm} range={base.idealHeightRatio} />}
      {style && <SchoolLines bouquet={bouquet} style={style} />}
      <BouquetScene
        bouquet={bouquet}
        renderHead={(head, placed, stem, index) => {
          const { x, y } = headPosition(placed, depthCm);
          const grabRadius = Math.max(MIN_GRAB_RADIUS_CM, stem.headDiameterCm / 2 + 0.6);
          const isCrossed = placed.lean !== undefined && placed.lean !== main;
          return (
            <g
              className={['stem', isCrossed && 'crossed', pointedRule && !pointedRule.stems.includes(index) && 'faded'].filter(Boolean).join(' ')}
              role="button"
              tabIndex={0}
              aria-pressed={index === selected}
              aria-label={describeStem(placed, stem, isCrossed)}
              onPointerDown={(event) => startDrag(event, index, placed)}
              onFocus={() => dispatch({ type: 'select', index })}
              onKeyDown={handleKey}
            >
              <circle className="stem-ring" cx={x} cy={-y} r={grabRadius} />
              {head}
            </g>
          );
        }}
      />
    </svg>
  );
}
