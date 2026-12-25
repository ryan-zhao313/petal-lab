import type { Range } from '../../domain/types';
import { darken, lighten } from './mixColor';

/** How far the paper reaches out to each side and up, in cm. */
export type WrapSize = { halfWidth: number; height: number };

const [LOW, HIGH]: Range = [0.5, 0.72];

/** The sheet behind the flowers. The tie is at 0,0. */
export function WrapBack({ hex, size: { halfWidth: w, height: h } }: { hex: string; size: WrapSize }) {
  const top = h * HIGH;
  return (
    <g>
      <path
        d={`M0 1L${-w * 0.98} ${-top * 0.86}L${-w * 0.5} ${-top * 1.06}L${-w * 0.08} ${-top * 0.94}L${w * 0.46} ${-top * 1.1}L${w} ${-top * 0.84}Z`}
        fill={darken(hex, 0.12)}
      />
      <path d={`M0 1L${-w * 0.5} ${-top * 1.06}L${-w * 0.08} ${-top * 0.94}Z`} fill={darken(hex, 0.05)} />
    </g>
  );
}

/** The two flaps folded over the stems, and the paper below the tie. */
export function WrapFront({ hex, size: { halfWidth: w, height: h } }: { hex: string; size: WrapSize }) {
  const top = h * LOW;
  return (
    <g>
      <path d="M-1.5 0L-5.2 12.6L-1.6 11.8L1.2 12.9L5 12.2L1.5 0Z" fill={darken(hex, 0.08)} />
      <path d="M-.4 0L-1.6 11.8L1.2 12.9L.6 0Z" fill={lighten(hex, 0.12)} />
      <path d={`M1 1.2L${w} ${-top * 1.18}L${w * 0.62} ${-top * 0.98}L${-w * 0.3} ${-top * 0.36}L-1.6 .6Z`} fill={darken(hex, 0.06)} />
      <path d={`M-1 1.2L${-w} ${-top * 1.2}L${-w * 0.6} ${-top}L${w * 0.34} ${-top * 0.3}L1.6 .6Z`} fill={lighten(hex, 0.12)} />
      <path d={`M${-w * 0.6} ${-top}L${w * 0.34} ${-top * 0.3}`} stroke={darken(hex, 0.16)} strokeWidth={0.14} />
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
