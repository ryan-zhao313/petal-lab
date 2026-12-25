import { useState, type CSSProperties, type ReactNode } from 'react';
import { catalog } from '../../domain/catalog';
import { findStem } from '../builder/builderReducer';
import { Bloom, Stalk } from '../drawing/Bloom';
import { Paper } from '../drawing/Paper';
import { leaf } from '../drawing/paperShapes';
import { VaseBack, VaseFront } from '../drawing/Vase';

const LEAF = '#84c088';
const STEEL = '#8d949b';

/** Leaves hang on the stalk at these depths below the bloom, in cm. */
export function Flower({
  id,
  x,
  y,
  turn = 0,
  length,
  leaves = [],
  leafHex,
  pivotY = 0,
}: {
  id: string;
  x: number;
  y: number;
  turn?: number;
  length: number;
  leaves?: readonly number[];
  leafHex?: string;
  pivotY?: number;
}) {
  const stem = findStem(id)!;
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) translate(0 ${-pivotY})`}>
      <Stalk stem={stem} d={`M0 0V${length}`} width={Math.max(0.7, stem.stemDiameterMm / 9)} />
      {leaves.map((depth, i) => (
        <Leaf key={depth} x={0} y={depth} side={i % 2 ? -1 : 1} hex={leafHex} />
      ))}
      <Bloom stem={stem} />
    </g>
  );
}

export const Leaf = ({ x, y, turn = 0, side = 1, hex = LEAF }: { x: number; y: number; turn?: number; side?: number; hex?: string }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${side} 1)`}>
    <Paper pieces={[leaf([0, 0], [9, -4.4], 2.3, hex, { bend: -0.8 })]} />
  </g>
);

/** A leaf that bends at its joint, lets go and sways down by `drop`. It comes to rest `drift` from the stem, turned by `rest`. */
export const FallingLeaf = ({
  x,
  y,
  side = 1,
  order,
  drop,
  drift,
  rest,
}: {
  x: number;
  y: number;
  side?: 1 | -1;
  order: number;
  drop: number;
  drift: number;
  rest: number;
}) => (
  <g transform={`translate(${x} ${y})`}>
    <g
      className="falling-leaf"
      style={{ '--side': side, '--order': order, '--drop': `${drop}px`, '--drift': `${drift}px`, '--rest': `${rest}deg` } as CSSProperties}
    >
      <g>
        <g>
          <Leaf x={0} y={0} />
        </g>
      </g>
    </g>
  </g>
);

/** The blades meet at 0,0 and point right. */
export const Snips = ({ x, y, turn = 0, size = 1 }: { x: number; y: number; turn?: number; size?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}>
    {[-1, 1].map((side) => (
      <g key={side} transform={`rotate(${side * 13} -7 0)`}>
        <path d={`M-9 ${side * 0.2}L2.5 ${-side * 0.4}L-7 ${side * 1.7}Z`} fill={STEEL} />
        <path
          d={`M-8 ${side * 0.6}C-12 ${side * 1.4} -13 ${side * 3.6} -18 ${side * 3.4}C-22 ${side * 3.2} -22 ${side * 0.4} -17 ${side * 0.7}C-13 ${side * 1} -11 ${side * 0.2} -8 ${side * 0.6}Z`}
          fill="#c8371b"
        />
      </g>
    ))}
    <circle cx={-7} r={0.8} fill="#16241c" />
  </g>
);

export const Vase = ({ x, y, vaseId = 'classic-cylinder', children }: { x: number; y: number; vaseId?: string; children?: ReactNode }) => {
  const vase = catalog.vases.find(({ id }) => id === vaseId)!;
  return (
    <g transform={`translate(${x} ${y})`}>
      <VaseBack vase={vase} />
      {children}
      <VaseFront vase={vase} />
    </g>
  );
};

export const Guide = ({ d }: { d: string }) => <path d={d} fill="none" stroke="#16241c" strokeWidth={0.45} strokeDasharray="1.4 1.2" />;
export const Arrow = ({ d, head }: { d: string; head: string }) => (
  <path d={`${d}${head}`} fill="none" stroke="#16241c" strokeWidth={0.8} strokeLinecap="round" strokeLinejoin="round" />
);
/** A round table top, seen from a little above. */
export const Table = ({ y }: { y: number }) => (
  <path
    d={`M5 ${y + 0.4}C12 ${y - 2.6} 46 ${y - 3} 55 ${y + 0.2}C58 ${y + 3.4} 40 ${y + 5} 28 ${y + 4.8}C14 ${y + 4.6} 1 ${y + 3} 5 ${y + 0.4}Z`}
    fill="var(--table)"
  />
);

export interface Skill {
  title: string;
  text: string;
  steps: readonly { picture: ReactNode; caption: string }[];
}

/** One job, taught with one big picture. Pick a step, or go through them in order. Each picture is 60 by 60. */
export function SkillSteps({ title, text, steps }: Skill) {
  const [at, setAt] = useState(0);
  return (
    <section className="skill">
      <svg key={at} viewBox="0 0 60 60" aria-hidden="true">
        {steps[at]!.picture}
      </svg>
      <div>
        <h2>{title}</h2>
        <p>{text}</p>
        <ol>
          {steps.map(({ caption }, i) => (
            <li key={caption}>
              <button type="button" aria-pressed={i === at} onClick={() => setAt(i)}>
                {caption}
              </button>
            </li>
          ))}
        </ol>
        <button type="button" className="button" onClick={() => setAt((at + 1) % steps.length)}>
          {at === steps.length - 1 ? 'Watch again' : 'Next step'}
        </button>
      </div>
    </section>
  );
}
