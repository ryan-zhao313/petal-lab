import { memo, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { arrangeDome } from '../../domain/arrange';
import { hueName, isWarm, pickPosy, type PlanName, type PosyFlower as PosyPick } from '../../domain/colorPosy';
import { encodeGift } from '../../domain/gift';
import { HARMONIES } from '../../domain/scoreColor';
import { Chips } from '../Chips';
import { Head } from '../drawing/Bloom';
import { Paper } from '../drawing/Paper';
import { leaf } from '../drawing/paperShapes';
import { cqw, useWheelMotion } from './useWheelMotion';

const PLANS: Record<PlanName, { name: string; why: string }> = {
  monochrome: { name: 'One color', why: 'Calm and sure of itself. Mix light and deep shades, or it can look flat.' },
  analogous: { name: 'Neighbors', why: 'Colors that sit side by side blend softly, like a sunset. The easiest plan to get right.' },
  complementary: { name: 'Opposites', why: 'Each one makes the other look brighter. Use a lot of one and a little of the other.' },
  triadic: { name: 'Three apart', why: 'Lively, like a market stall. Let one color lead and keep the other two small.' },
};

const PAPER_SHADES = {
  deep: (hue: number) => `oklch(0.53 0.14 ${hue})`,
  true: (hue: number) => `oklch(0.73 0.14 ${hue})`,
  light: (hue: number) => `oklch(0.88 0.07 ${hue})`,
};

const BANDS = [
  { shade: PAPER_SHADES.deep, inner: 41, outer: 49 },
  { shade: PAPER_SHADES.true, inner: 33, outer: 41 },
  { shade: PAPER_SHADES.light, inner: 27, outer: 33 },
];
const SLICE_DEGREES = 15;
const START_HUE = 40;
const SWAP_EVERY_MS = 55;

const pointAt = (degrees: number, radius: number) => {
  const angle = ((degrees - 90) * Math.PI) / 180;
  return `${(radius * Math.cos(angle)).toFixed(2)} ${(radius * Math.sin(angle)).toFixed(2)}`;
};

function ringPart(from: number, to: number, inner: number, outer: number) {
  const isLong = to - from > 180 ? 1 : 0;
  return `M${pointAt(from, outer)}A${outer} ${outer} 0 ${isLong} 1 ${pointAt(to, outer)}L${pointAt(to, inner)}A${inner} ${inner} 0 ${isLong} 0 ${pointAt(from, inner)}Z`;
}

const Slices = memo(() =>
  Array.from({ length: 360 / SLICE_DEGREES }, (_, i) => i * SLICE_DEGREES).flatMap((hue) =>
    BANDS.map(({ shade, inner, outer }) => <path key={`${hue} ${outer}`} d={ringPart(hue - SLICE_DEGREES / 2 - 0.15, hue + SLICE_DEGREES / 2 + 0.15, inner, outer)} fill={shade(hue)} />),
  ),
);

/** Where a plan opens the wheel, always as three windows, so one plan can slide into the next. */
const windowsOf = (planName: PlanName) => {
  const { reach } = HARMONIES.find(({ name }) => name === planName)!;
  const side = { monochrome: 0, analogous: 0, complementary: 180, triadic: 120 }[planName];
  return { side, reach: reach + 2 };
};

/** The paper that covers every color outside the plan. */
function coverPath({ side, reach }: { side: number; reach: number }) {
  const open = [-side, 0, side].map((centre) => [centre - reach, centre + reach] as const);
  let from = -180;
  let d = '';
  for (const [start, end] of open) {
    if (start > from) d += ringPart(from, start, 26.8, 48.2);
    from = Math.max(from, end);
  }
  return from < 180 ? d + ringPart(from, 180, 26.8, 48.2) : d;
}

const PLAN_MS = 420;
const easeOut = (t: number) => 1 - (1 - t) ** 3;

/** The paper cover, which slides to its new place when the plan changes. */
function Cover({ planName }: { planName: PlanName }) {
  const path = useRef<SVGPathElement>(null);
  const marks = useRef<SVGGElement>(null);
  const shown = useRef(windowsOf(planName));

  useEffect(() => {
    const from = shown.current;
    const to = windowsOf(planName);
    const isStill = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const began = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const t = isStill ? 1 : easeOut(Math.min(Math.max((now - began) / PLAN_MS, 0), 1));
      shown.current = { side: from.side + (to.side - from.side) * t, reach: from.reach + (to.reach - from.reach) * t };
      path.current?.setAttribute('d', coverPath(shown.current));
      [...(marks.current?.children ?? [])].forEach((mark, i) => mark.setAttribute('transform', `rotate(${(i ? 1 : -1) * shown.current.side})`));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    step(began);
    return () => cancelAnimationFrame(frame);
  }, [planName]);

  return (
    <g pointerEvents="none">
      <path ref={path} fill="#fbf9f5" fillOpacity={0.7} />
      <g ref={marks} fill="#8d8579">
        <circle cy={-50.6} r={1.3} />
        <circle cy={-50.6} r={1.3} />
      </g>
      {/* A still rim and middle hide the edges of the turning disc, which look jagged on some screens. */}
      <circle r={49} fill="none" stroke="#fbf9f5" strokeWidth={2} />
      <circle r={27} fill="#fbf9f5" />
      <circle className="wheel-focus" r={48.6} fill="none" stroke="#3f5e4d" strokeWidth={0.8} />
    </g>
  );
}

const PETAL_RADIUS = { middle: 9.6, around: 8.2 };

const PosyFlower = memo(({ flower, radius }: { flower: PosyPick; radius: number }) => (
  <svg viewBox="-0.65 -0.65 1.3 1.3" style={{ width: cqw(radius * 2.6) }}>
    <Head stem={flower.stem} />
  </svg>
));

const Leaves = memo(() => (
  <svg viewBox="-27 -27 54 54" style={{ width: '50cqw' }}>
    {Array.from({ length: 9 }, (_, i) => (
      <g key={i} transform={`rotate(${i * 40 + 12})`}>
        <Paper pieces={[leaf([0, -12], [0, -25], 3.4, i % 2 ? '#84c088' : '#74b07a')]} />
      </g>
    ))}
  </svg>
));

const LEAVES = ['ruscus', 'silver-dollar-eucalyptus', 'ruscus', 'silver-dollar-eucalyptus'];

/** Swaps one flower at a time, going around, until the bunch matches the plan. */
function useChangingPosy(target: readonly PosyPick[], onSwap: (place: number) => void) {
  const [shown, setShown] = useState(target);
  const last = useRef(0);
  useEffect(() => {
    const places = Array.from({ length: target.length }, (_, i) => (last.current + 1 + i) % target.length);
    const place = places.find((each) => target[each]!.key !== shown[each]!.key);
    if (place === undefined) return;
    const timer = window.setTimeout(() => {
      last.current = place;
      setShown(shown.with(place, target[place]!));
      onSwap(place);
    }, SWAP_EVERY_MS);
    return () => window.clearTimeout(timer);
  });
  return shown;
}

export function ColorWheel() {
  const [planName, setPlanName] = useState<PlanName>('analogous');
  const [hue, setHue] = useState(START_HUE);
  const { picture, nudge, flick, pop, hover, ring } = useWheelMotion(START_HUE, setHue);

  const posy = pickPosy(planName, hue);
  const shown = useChangingPosy(posy, pop);
  const names = [...new Set(posy.map(({ name }) => name))];
  const isRare = posy.every(({ isNeutral }) => isNeutral);
  const color = hueName(hue);
  const { centres } = HARMONIES.find(({ name }) => name === planName)!;

  function onKeyDown(event: KeyboardEvent) {
    const steps: Record<string, number> = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5, PageUp: 30, PageDown: -30, Home: -hue, End: 359 - hue };
    if (!(event.key in steps)) return;
    nudge(-steps[event.key]!);
    event.preventDefault();
  }

  function build() {
    const bouquet = arrangeDome('classic-cylinder', [...posy.map(({ key }) => key), ...LEAVES]);
    window.location.hash = `#/remix/${encodeGift({ bouquet, to: '', from: '', note: '' })}`;
  }

  return (
    <section className="wheel" aria-labelledby="wheel">
      <div className="wheel-top">
        <div
          ref={picture}
          className="wheel-picture"
          role="slider"
          tabIndex={0}
          aria-label="Turn the color wheel"
          aria-valuemin={0}
          aria-valuemax={359}
          aria-valuenow={hue}
          aria-valuetext={`${color}: ${names.join('; ')}`}
          onKeyDown={onKeyDown}
          {...hover}
        >
          <svg data-moves viewBox="-54 -54 108 108">
            <Slices />
          </svg>
          <svg viewBox="-54 -54 108 108">
            <circle className="wheel-ring" r={37.5} fill="none" stroke="transparent" strokeWidth={21.4} pointerEvents="stroke" {...ring} />
            <Cover planName={planName} />
          </svg>
          <div data-moves className="posy-layer">
            <Leaves />
          </div>
          <svg data-moves className="wheel-marker" viewBox="-54 -54 108 108">
            <path d="M-2.6 -53.2H2.6L0 -47Z" fill="#1f1d1a" />
          </svg>
          {shown
            .map((flower, place) => (
              <div data-moves className="posy-layer" key={place}>
                <PosyFlower flower={flower} radius={place === 0 ? PETAL_RADIUS.middle : PETAL_RADIUS.around} />
              </div>
            ))
            .toReversed()}
        </div>
        <div>
          <h2 id="wheel">Play with color</h2>
          <p>Drag the wheel, or give it a spin. The bunch in the middle changes with it.</p>
          <Chips label="Plan" options={HARMONIES.map(({ name }) => ({ id: name, name: PLANS[name].name }))} value={planName} onChange={setPlanName} />
          <p className="wheel-why">{PLANS[planName].why}</p>
          <p className="wheel-fits">
            <strong>{color}</strong> {isRare ? 'Hardly any flower is this color. Let leaves or the vase bring it.' : names.join('; ')}
          </p>
          <div className="wheel-actions">
            <button type="button" className="button primary" onClick={() => flick((Math.random() < 0.5 ? -1 : 1) * (450 + Math.random() * 400))}>
              Spin
            </button>
            <button type="button" className="button" onClick={build}>
              Build this bunch
            </button>
          </div>
        </div>
      </div>
      <ul className="color-notes">
        <li>
          <span className="color-strip" aria-hidden="true">
            <i style={{ flex: 6, background: PAPER_SHADES.true(hue) }} />
            <i style={{ flex: 3, background: centres.length > 1 ? PAPER_SHADES.true(hue + centres[1]!) : PAPER_SHADES.light(hue) }} />
            <i style={{ flex: 1, background: centres.length > 2 ? PAPER_SHADES.true(hue + centres[2]!) : '#fff' }} />
          </span>
          <h3>Let one color lead</h3>
          <p>Use a lot of one color, some of the next and only a touch of the last. Equal parts compete.</p>
        </li>
        <li>
          <span className="color-strip" aria-hidden="true">
            <i style={{ background: PAPER_SHADES.light(hue) }} />
            <i style={{ background: PAPER_SHADES.true(hue) }} />
            <i style={{ background: PAPER_SHADES.deep(hue) }} />
          </span>
          <h3>Mix light and deep</h3>
          <p>The rings show each color pale, true and dark. Pale flowers stand out and dark ones add depth.</p>
        </li>
        <li>
          <span className="color-strip" aria-hidden="true">
            {[10, 45, 85, 230, 265, 300].map((each) => (
              <i key={each} style={{ background: PAPER_SHADES.true(each), opacity: isWarm(each) === isWarm(hue) ? 1 : 0.3 }} />
            ))}
          </span>
          <h3>Warm or cool</h3>
          <p>Reds and yellows feel lively and seem closer. Blues and purples feel quiet and seem farther away.</p>
        </li>
        <li>
          <span className="color-strip" aria-hidden="true">
            {['#fff', '#f6eedd', '#a9cf9f', '#74b07a'].map((each) => (
              <i key={each} style={{ background: each }} />
            ))}
          </span>
          <h3>White gives a rest</h3>
          <p>White, cream and green go with every plan. When two colors argue, put white between them.</p>
        </li>
      </ul>
    </section>
  );
}
