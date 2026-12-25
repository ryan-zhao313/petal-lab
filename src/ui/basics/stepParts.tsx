import type { ReactNode } from 'react';
import { catalog } from '../../domain/catalog';
import { findStem } from '../builder/builderReducer';
import { Bloom, Stalk } from '../drawing/Bloom';
import { Paper } from '../drawing/Paper';
import { leaf } from '../drawing/paperShapes';
import { VaseBack, VaseFront } from '../drawing/Vase';

const LEAF = '#84c088';
const STEEL = '#8d949b';

/** Leaves hang on the stalk at these depths below the bloom, in cm. */
export function Flower({ id, x, y, turn = 0, length, leaves = [], leafHex, pivotY = 0 }: { id: string; x: number; y: number; turn?: number; length: number; leaves?: readonly number[]; leafHex?: string; pivotY?: number }) {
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

/** The blades meet at 0,0 and point right. */
export const Snips = ({ x, y, turn = 0, size = 1 }: { x: number; y: number; turn?: number; size?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}>
    {[-1, 1].map((side) => (
      <g key={side} transform={`rotate(${side * 13} -7 0)`}>
        <path d={`M-9 ${side * 0.2}L2.5 ${-side * 0.4}L-7 ${side * 1.7}Z`} fill={STEEL} />
        <path d={`M-8 ${side * 0.6}C-12 ${side * 1.4} -13 ${side * 3.6} -18 ${side * 3.4}C-22 ${side * 3.2} -22 ${side * 0.4} -17 ${side * 0.7}C-13 ${side * 1} -11 ${side * 0.2} -8 ${side * 0.6}Z`} fill="#c8371b" />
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
export const Arrow = ({ d, head }: { d: string; head: string }) => <path d={`${d}${head}`} fill="none" stroke="#16241c" strokeWidth={0.8} strokeLinecap="round" strokeLinejoin="round" />;
export const Table = ({ y }: { y: number }) => <rect x={0} y={y} width={60} height={60 - y} fill="var(--table)" />;

export interface Skill {
  title: string;
  text: string;
  steps: readonly { picture: ReactNode; caption: string }[];
}

/** One job, taught in a row of pictures on a 60 by 60 frame. */
export function SkillSteps({ title, text, steps }: Skill) {
  return (
    <section className="skill">
      <div>
        <h2>{title}</h2>
        <p>{text}</p>
      </div>
      <ol>
        {steps.map(({ picture, caption }) => (
          <li key={caption}>
            <svg viewBox="0 0 60 60" aria-hidden="true">
              {picture}
            </svg>
            <p>{caption}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
