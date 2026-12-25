import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import type { Point } from '../../domain/geometry';
import { headPosition, placeHeads } from '../../domain/geometry';
import type { IkebanaStyle } from '../../domain/ikebana';
import { catalog } from '../../domain/catalog';
import { stemDepthCm } from '../../domain/placement';
import { rowOf, type Row } from '../../domain/rows';
import { HAND_TIED_HANDLE } from '../../domain/scoreBouquet';
import { mainLean } from '../../domain/scoreSpiral';
import type { Bouquet, PartReport, PlacedStem, Range, StemAsset } from '../../domain/types';
import { BouquetScene, describeBouquet, frameAround, inDepthOrder, stageViewBox } from '../drawing/BouquetDrawing';
import { findVase, type BuilderAction } from './builderReducer';
import { SchoolLines } from './SchoolLines';
import { useFrame } from './useFrame';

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
  /** The only row that can be reached. The others fade. */
  row: Row | null;
  /** False where a finger is too big to place a flower. Tapping one still chooses it. */
  canDrag: boolean;
  dispatch: (action: BuilderAction) => void;
}

interface Drag {
  /** The finger or mouse that holds the flower. Any other one is ignored. */
  pointerId: number;
  index: number;
  startX: number;
  startY: number;
  grabOffset: Point;
  hasMoved: boolean;
  /** The flower that was already chosen by hand. Tapping the same spot again means the one behind it. */
  chosenBefore: number | null;
}

const grabRadiusOf = (stem: StemAsset) => Math.max(MIN_GRAB_RADIUS_CM, stem.headDiameterCm / 2 + 0.6);

function describeStem(placed: PlacedStem, stem: StemAsset, isCrossed: boolean): string {
  const tilt = Math.round(Math.abs(placed.tiltDeg));
  const lean = tilt === 0 ? 'upright' : `leaning ${tilt} degrees ${placed.tiltDeg < 0 ? 'left' : 'right'}`;
  return `${stem.name}, ${lean}, ${Math.round(placed.cutLengthCm)} cm long${isCrossed ? ', crossed' : ''}`;
}

/** Where the tallest bloom should reach, drawn on the stage while the height rule is pointed at. */
function HeightBand({ heightCm, range: [low, high], left }: { heightCm: number; range: Range; left: number }) {
  const [bottom, top] = [-low * heightCm, -high * heightCm];
  return (
    <g className="height-band">
      <rect x={-300} y={top} width={600} height={bottom - top} />
      <path d={`M-300 ${top}H300M-300 ${bottom}H300`} />
      <text x={left + 1} y={top - 1}>
        Tallest bloom here
      </text>
    </g>
  );
}

export function Stage({ bouquet, selected, pointedRule, style, row, canDrag, dispatch }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const dragRef = useRef<Drag | null>(null);
  const base = findVase(bouquet.vaseId) ?? HAND_TIED_HANDLE;
  const baseHeightCm = base.heightCm;
  const depthCm = stemDepthCm(findVase(bouquet.vaseId));

  const frame = style ? stageViewBox(baseHeightCm) : frameAround(bouquet);
  const setHeld = useFrame(svgRef, frame);
  /** The flower chosen by hand. Flowers that cover it turn see-through. A flower that was just added covers nothing. */
  const [peekedAt, setPeekedAt] = useState<number | null>(null);
  const heads = placeHeads(bouquet.stems, catalog.stems, depthCm);
  const chosen = selected === null ? undefined : heads[selected];
  const covering = new Set<number>();
  if (chosen && peekedAt === selected) {
    const order = inDepthOrder(bouquet.stems);
    for (const index of order.slice(order.indexOf(selected!) + 1)) {
      const { x, y, stem } = heads[index]!;
      if (Math.hypot(x - chosen.x, y - chosen.y) < ((stem.headDiameterCm + chosen.stem.headDiameterCm) / 2) * 0.85) covering.add(index);
    }
  }

  const main = mainLean(bouquet.stems.flatMap(({ lean }) => lean ?? []));

  function toCentimeters(event: PointerEvent): Point {
    const matrix = svgRef.current!.getScreenCTM()!.inverse();
    const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix);
    return { x, y: -y };
  }

  function startDrag(event: PointerEvent, index: number, placed: PlacedStem) {
    if (event.button !== 0 || dragRef.current) return;
    if (canDrag) setHeld(true);
    const pointer = toCentimeters(event);
    const head = headPosition(placed, depthCm);
    dragRef.current = {
      pointerId: event.pointerId,
      index,
      startX: event.clientX,
      startY: event.clientY,
      grabOffset: { x: head.x - pointer.x, y: head.y - pointer.y },
      hasMoved: false,
      chosenBefore: selected === peekedAt ? selected : null,
    };
    svgRef.current!.setPointerCapture(event.pointerId);
    // Without dragging, a finger on a flower may be scrolling the page. Wait for the tap to end.
    if (canDrag) choose(index);
  }

  function choose(index: number) {
    setPeekedAt(index);
    dispatch({ type: 'select', index });
  }

  function continueDrag(event: PointerEvent) {
    const drag = dragRef.current;
    if (drag?.pointerId !== event.pointerId) return;
    const isNewDrag = !drag.hasMoved;
    if (isNewDrag && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < DRAG_THRESHOLD_PX) return;

    drag.hasMoved = true;
    if (!canDrag) return;
    const pointer = toCentimeters(event);
    const target = { x: pointer.x + drag.grabOffset.x, y: pointer.y + drag.grabOffset.y };
    dispatch({ type: 'aim', index: drag.index, target, isNewDrag });
  }

  function endDrag(event: PointerEvent) {
    if (dragRef.current?.pointerId !== event.pointerId) return;
    dragRef.current = null;
    setHeld(false);
  }

  function release(event: PointerEvent) {
    const drag = dragRef.current;
    if (drag?.pointerId !== event.pointerId) return;
    endDrag(event);
    if (drag.hasMoved) return;
    if (drag.chosenBefore === null) return choose(drag.index);
    const under = document.elementsFromPoint(event.clientX, event.clientY).flatMap((element) => element.closest<SVGGElement>('.stem')?.dataset.index ?? []);
    const stack = [...new Set(under)].map(Number);
    const place = stack.indexOf(drag.chosenBefore);
    choose(place < 0 ? drag.index : stack[(place + 1) % stack.length]!);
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
      className={canDrag ? 'stage' : 'stage tap-only'}
      preserveAspectRatio="xMidYMax meet"
      role="group"
      aria-label={describeBouquet(bouquet)}
      onPointerDown={(event) => {
        if (!dragRef.current && !(event.target as Element).closest('.stem')) dispatch({ type: 'select', index: null });
      }}
      onPointerMove={continueDrag}
      onPointerUp={release}
      onPointerCancel={endDrag}
    >
      <path
        className="stage-table"
        d={`M-300 ${baseHeightCm + 14}C-120 ${baseHeightCm + 6} -40 ${baseHeightCm} 0 ${baseHeightCm}C46 ${baseHeightCm} 120 ${baseHeightCm + 5} 300 ${baseHeightCm + 18}V300H-300Z`}
      />
      {pointedRule?.part === 'proportion' && <HeightBand heightCm={baseHeightCm} range={base.idealHeightRatio} left={parseFloat(frame)} />}
      {style && <SchoolLines bouquet={bouquet} style={style} />}
      <BouquetScene
        bouquet={bouquet}
        row={row}
        renderHead={(head, placed, stem, index) => {
          const { x, y } = headPosition(placed, depthCm);
          const isOut = row !== null && rowOf(placed, stem) !== row;
          const isCrossed = placed.lean !== undefined && placed.lean !== main;
          return (
            <g
              className={[
                'stem',
                isCrossed && 'crossed',
                isOut && 'out',
                (isOut || covering.has(index) || (pointedRule && !pointedRule.stems.includes(index))) && 'faded',
              ]
                .filter(Boolean)
                .join(' ')}
              data-index={index}
              role="button"
              tabIndex={0}
              aria-pressed={index === selected}
              aria-label={describeStem(placed, stem, isCrossed)}
              onPointerDown={(event) => startDrag(event, index, placed)}
              onFocus={() => {
                dispatch({ type: 'select', index });
                setPeekedAt(index);
              }}
              onKeyDown={handleKey}
            >
              <circle className="stem-ring" cx={x} cy={-y} r={grabRadiusOf(stem)} />
              {head}
            </g>
          );
        }}
      />
      {chosen && <circle className="chosen-ring" cx={chosen.x} cy={-chosen.y} r={grabRadiusOf(chosen.stem)} />}
    </svg>
  );
}
