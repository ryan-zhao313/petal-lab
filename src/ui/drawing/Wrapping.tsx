import type { PlacedHead } from '../../domain/geometry';
import { darken, lighten } from './mixColor';

/** How far the paper reaches out on one side, and how high its outer corner stands there, in cm. */
interface Side {
  reach: number;
  corner: number;
}

export interface WrapShape {
  left: Side;
  right: Side;
  /** The top edge of the sheet behind the flowers, from left to right. */
  rim: readonly (readonly [x: number, y: number])[];
  /** Bigger bunches get a bigger bow. 1 is a dozen medium stems. */
  bowScale: number;
}

const MIN_REACH = 9;
/** The corners stay between these shares of the height, so the paper is neither a plate nor a tube. */
const [LOWEST_CORNER, HIGHEST_CORNER] = [0.38, 0.6];
/** The part of a bloom, down from its middle, that should still show above the paper. */
const SHOWN_BELOW_MIDDLE = 0.35;
/** Where the peaks and dips of the rim stand between the two corners. Uneven, as folded paper is. */
const RIM_AT = [-0.98, -0.52, -0.1, 0.44, 0.98];

const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value));

/** Fits the paper to the flowers, each side for itself. */
export function wrapAround(heads: readonly PlacedHead[]): WrapShape {
  const height = Math.max(12, ...heads.map(({ y }) => y));
  const sideOf = (sign: 1 | -1): Side => {
    const reach = Math.max(MIN_REACH, ...heads.map(({ x, stem }) => x * sign + stem.headDiameterCm / 2)) + 1.5;
    const room = heads.filter(({ x }) => x * sign > 1).map(({ x, y, stem }) => ((y - (stem.headDiameterCm / 2) * SHOWN_BELOW_MIDDLE) * reach) / (x * sign));
    return { reach, corner: clamp(Math.min(...room), height * LOWEST_CORNER, height * HIGHEST_CORNER) };
  };
  const [left, right] = [sideOf(-1), sideOf(1)];
  const rim = RIM_AT.map((share, i) => {
    const x = share * (share < 0 ? left : right).reach;
    const nearby = heads.filter((head) => Math.abs(head.x - x) < 6).map(({ y }) => y);
    const isPeak = i % 2 === 1;
    return [x, -clamp(Math.max(0, ...nearby) * (isPeak ? 0.92 : 0.74), height * 0.62, height * 0.86)] as const;
  });
  return { left, right, rim, bowScale: clamp((left.reach + right.reach) / 30, 0.85, 1.2) };
}

/** The outer edge of a flap, from the tie up to its corner. It bellies out a little, as rolled paper does. */
const edge = ({ reach, corner }: Side, sign: 1 | -1) => `Q${sign * reach * 0.62} ${-corner * 0.36} ${sign * reach} ${-corner}`;

/** Everything above the outer edges of the paper. What a low bloom has below them is inside the wrap. */
export const insideWrap = ({ left, right }: WrapShape) =>
  `M0 1.2${edge(left, -1)}V-300H${right.reach}V${-right.corner}Q${right.reach * 0.62} ${-right.corner * 0.36} 0 1.2Z`;

/** The sheet behind the flowers. The tie is at 0,0. */
export function WrapBack({ hex, shape: { rim } }: { hex: string; shape: WrapShape }) {
  const [first, ...others] = rim;
  const top = others.map(([x, y], i) => {
    const [fromX, fromY] = rim[i]!;
    return `Q${(fromX + x) / 2} ${(fromY + y) / 2 + (i % 2 ? 1.1 : -1.1)} ${x} ${y}`;
  });
  return (
    <g>
      <path d={`M0 1L${first!.join(' ')}${top.join('')}Z`} fill={darken(hex, 0.12)} />
      <path d={`M0 1L${rim[1]!.join(' ')}${top[1]}Z`} fill={darken(hex, 0.05)} />
      <path d={`M0 1L${rim[3]!.join(' ')}${top[3]}Z`} fill={darken(hex, 0.17)} />
    </g>
  );
}

/** The two flaps folded over the stems, and the paper below the tie. */
export function WrapFront({ hex, shape: { left, right, bowScale } }: { hex: string; shape: WrapShape }) {
  const crossing = -(left.corner + right.corner) * 0.13;
  /** From the outer corner, over the flowers and down to the other side. */
  const fold = (side: Side, other: Side, sign: 1 | -1) => `Q${sign * side.reach * 0.42} ${-side.corner * 0.7} ${-sign * other.reach * 0.32} ${crossing}`;
  const crease = (side: Side, sign: 1 | -1) =>
    `M${sign * 0.4} 0Q${sign * side.reach * 0.46} ${-side.corner * 0.36} ${sign * side.reach * 0.8} ${-side.corner * 0.86}`;
  return (
    <g>
      <g transform={`scale(${bowScale})`}>
        <path d="M-1.5 0Q-3.6 6 -5.2 12.6L-1.6 11.8L1.2 12.9L5 12.2Q3 6 1.5 0Z" fill={darken(hex, 0.08)} />
        <path d="M-.4 0L-1.6 11.8L1.2 12.9L.6 0Z" fill={lighten(hex, 0.12)} />
      </g>
      <path d={`M0 1.2${edge(right, 1)}${fold(right, left, 1)}L-1.4 .6Z`} fill={darken(hex, 0.06)} />
      <path d={crease(right, 1)} fill="none" stroke={darken(hex, 0.13)} strokeWidth={0.16} />
      <path d={`M0 1.2${edge(left, -1)}${fold(left, right, -1)}L1.4 .6Z`} fill={lighten(hex, 0.12)} />
      <path d={crease(left, -1)} fill="none" stroke={darken(hex, 0.07)} strokeWidth={0.16} />
      <path d={`M${-left.reach} ${-left.corner}${fold(left, right, -1)}`} fill="none" stroke={darken(hex, 0.16)} strokeWidth={0.14} />
    </g>
  );
}

export function Bow({ hex, isTwine }: { hex: string; isTwine: boolean }) {
  if (isTwine) {
    return (
      <g fill="none" stroke={hex} strokeWidth={0.42} strokeLinecap="round">
        <path d="M0 0C-5 -4 -6 2 0 0C6 2 5 -4 0 0M0 0L-2.6 5.6M0 0L2.2 6" />
        <path d="M-1.7 -.7H1.7M-1.8 0H1.8M-1.7 .7H1.7" />
      </g>
    );
  }
  const shade = darken(hex, 0.2);
  return (
    <g fill={hex}>
      <path d="M-.4 .4C-1.6 2.6 -3.4 4.4 -3.6 7.4L-2.2 6.7L-1.3 7.8C-1 5 .2 3 .5 .6Z" fill={shade} />
      <path d="M.2 .4C1 2.8 2.7 4.2 3.2 7L4.2 6L5.2 6.6C4.6 4 2.4 2.4 .9 .3Z" fill={shade} />
      <path d="M0 0C-2 -3.4 -6.4 -3.8 -6.5 -.9C-6.5 1.8 -2.4 1.6 0 0Z" />
      <path d="M0 0C2 -3.4 6.4 -3.8 6.5 -.9C6.5 1.8 2.4 1.6 0 0Z" />
      <path d="M-.8 -.2C-2.4 -1.8 -4.8 -2.2 -5 -.9C-5 .3 -2.6 .5 -.8 -.2ZM.8 -.2C2.4 -1.8 4.8 -2.2 5 -.9C5 .3 2.6 .5 .8 -.2Z" fill={shade} />
      <rect x={-1.1} y={-1.15} width={2.2} height={2.3} rx={0.7} fill={lighten(hex, 0.14)} />
    </g>
  );
}
