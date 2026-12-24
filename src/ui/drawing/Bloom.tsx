import type { ReactNode } from 'react';
import type { StemAsset } from '../../domain/types';
import { branchShape, isBranch } from './branchShapes';
import { darken, lighten } from './mixColor';

/** Each head is drawn in a box one unit wide, centred on 0,0, with the stem below. */
type Head = (color: string, index: number) => ReactNode;

interface Drawing {
  head: Head;
  /**
   * Spray: small blooms on side branches. Sprig: leaves in pairs down the stem. Stack: leaves packed close, hugging the
   * stem. Drape: long leaves that hang. Spike: blooms packed along the tip.
   */
  layout?: 'spray' | 'sprig' | 'stack' | 'drape' | 'spike';
}

const GOLDEN_ANGLE = 137.5;
export const STEM_GREEN = '#5f8558';

function ring(count: number, draw: (index: number) => ReactNode, startAngle = 0) {
  return Array.from({ length: count }, (_, i) => (
    <g key={`${startAngle}-${i}`} transform={`rotate(${startAngle + (360 / count) * i})`}>
      {draw(i)}
    </g>
  ));
}

const roundPetal = (length: number, width: number, fill: string) => (
  <ellipse cy={-length / 2} rx={width / 2} ry={length / 2} fill={fill} />
);

const pointedPetal = (length: number, width: number, fill: string) => (
  <path
    d={`M0 0C${-width} ${-length * 0.35} ${-width * 0.6} ${-length * 0.8} 0 ${-length}C${width * 0.6} ${-length * 0.8} ${width} ${-length * 0.35} 0 0Z`}
    fill={fill}
  />
);

function ruffle(radius: number, points: number, depth: number): string {
  const steps = points * 2;
  const corners = Array.from({ length: steps }, (_, i) => {
    const r = i % 2 === 0 ? radius : radius * (1 - depth);
    const angle = (i / steps) * 2 * Math.PI;
    return `${(r * Math.cos(angle)).toFixed(3)} ${(r * Math.sin(angle)).toFixed(3)}`;
  });
  return `M${corners.join('L')}Z`;
}

/** Rows of rounded petals, each with a pale lip where it folds back. Later rows sit nearer the middle. */
const foldedRows = (color: string, rows: readonly (readonly [count: number, reach: number, size: number, shade: number])[]) =>
  rows.map(([count, reach, size, shade], row) => {
    const fill = shade < 0 ? darken(color, -shade) : lighten(color, shade);
    return (
      <g key={reach}>
        {ring(count, () => (
          <>
            <ellipse cy={-reach} rx={size * 1.12} ry={size} fill={lighten(fill, 0.22)} />
            <ellipse cy={-reach + size * 0.13} rx={size * 1.04} ry={size * 0.93} fill={fill} />
          </>
        ), row * 41)}
      </g>
    );
  });

const rose: Head = (color) => (
  <>
    {foldedRows(color, [[5, 0.27, 0.23, -0.12], [5, 0.2, 0.2, -0.04], [4, 0.13, 0.17, 0.04], [3, 0.07, 0.13, 0.12]])}
    <path d="M-.08 .02C-.09 -.1 .08 -.12 .09 -.01C.09 .08 -.04 .09 -.05 .01C-.05 -.04 .03 -.05 .04 0" fill={lighten(color, 0.16)} stroke={darken(color, 0.3)} strokeWidth={0.022} strokeLinecap="round" />
  </>
);

const gardenRose: Head = (color) => (
  <>
    {foldedRows(color, [[7, 0.3, 0.2, -0.1], [7, 0.24, 0.18, -0.02], [6, 0.18, 0.14, 0.06]])}
    <circle r={0.21} fill={darken(color, 0.08)} />
    {ring(5, () => foldedRows(color, [[1, 0.13, 0.07, 0.04], [1, 0.085, 0.055, -0.08], [1, 0.045, 0.035, -0.16]]), 12)}
  </>
);

/** A disc of seeds, set in the same spiral a real flower uses. */
const seeds = (radius: number, count: number, color: string) => (
  <>
    <circle r={radius} fill={color} />
    {Array.from({ length: count }, (_, i) => {
      const angle = (i * GOLDEN_ANGLE * Math.PI) / 180;
      const distance = radius * 0.94 * Math.sqrt((i + 0.5) / count);
      const fill = i < count * 0.35 ? darken(color, 0.38) : lighten(color, i % 2 ? 0.1 : 0.24);
      return <circle key={i} cx={distance * Math.cos(angle)} cy={distance * Math.sin(angle)} r={(radius * 0.8) / Math.sqrt(count)} fill={fill} />;
    })}
  </>
);

/** A petal with a lighter vein. */
const veinedPetal = (length: number, width: number, fill: string) => (
  <>
    {pointedPetal(length, width, fill)}
    <path d={`M0 ${-length * 0.3}V${-length * 0.86}`} stroke={lighten(fill, 0.24)} strokeWidth={0.01} strokeLinecap="round" />
  </>
);

const sunflower: Head = (color) => (
  <>
    {ring(17, (i) => pointedPetal(i % 2 ? 0.5 : 0.47, 0.13, darken(color, 0.16)), 10)}
    {ring(17, (i) => veinedPetal(i % 3 ? 0.46 : 0.49, 0.12, color))}
    {seeds(0.21, 70, '#6b4226')}
  </>
);

const gerbera: Head = (color) => (
  <>
    {ring(24, () => roundPetal(0.5, 0.085, darken(color, 0.14)), 7)}
    {ring(24, () => roundPetal(0.46, 0.08, color))}
    {ring(18, () => roundPetal(0.25, 0.045, lighten(color, 0.24)))}
    {seeds(0.115, 32, '#e9b94e')}
  </>
);

const zinnia: Head = (color) => (
  <>
    {[0.5, 0.42, 0.34, 0.26, 0.18].map((length, row) => (
      <g key={length}>{ring(15 - row * 2, () => roundPetal(length, 0.15, row % 2 ? lighten(color, 0.1 + row * 0.03) : darken(color, 0.14 - row * 0.03)), row * 12)}</g>
    ))}
    {ring(7, () => <circle cy={-0.075} r={0.024} fill="#f3cc55" />)}
    <circle r={0.05} fill={darken(color, 0.4)} />
  </>
);

const cosmos: Head = (color) => (
  <>
    {ring(8, (i) => (
      <>
        <path d="M0 0C-.09 -.12 -.2 -.36 -.17 -.46L-.09 -.49L-.045 -.465L0 -.5L.045 -.465L.09 -.49L.17 -.46C.2 -.36 .09 -.12 0 0Z" fill={i % 2 ? color : darken(color, 0.08)} />
        <path d="M-.05 -.16L-.08 -.42M.05 -.16L.08 -.42" stroke={darken(color, 0.16)} strokeWidth={0.008} />
      </>
    ))}
    {seeds(0.09, 22, '#eab83f')}
  </>
);

const scabiosa: Head = (color) => (
  <>
    {ring(9, (i) => <path d={ruffle(0.17, 7, 0.2)} transform="translate(0 -.33)" fill={i % 2 ? color : lighten(color, 0.14)} />)}
    {ring(9, () => <path d={ruffle(0.12, 6, 0.22)} transform="translate(0 -.23)" fill={lighten(color, 0.28)} />, 20)}
    {seeds(0.19, 40, lighten(color, 0.36))}
    {ring(11, () => <circle cy={-0.2} r={0.014} fill="#fbf8ef" />)}
  </>
);

const pomponDahlia: Head = (color) => (
  <>
    <circle r={0.49} fill={darken(color, 0.24)} />
    {Array.from({ length: 80 }, (_, i) => {
      const along = (80 - i) / 80;
      return (
        <g key={i} transform={`rotate(${i * GOLDEN_ANGLE}) translate(0 ${-0.44 * Math.sqrt(along)})`}>
          <circle r={0.035 + 0.03 * along} fill={lighten(color, 0.26 - along * 0.12)} />
          <circle cy={0.014} r={0.02 + 0.02 * along} fill={darken(color, 0.12)} />
        </g>
      );
    })}
  </>
);

const parrotTulip: Head = (color) => (
  <>
    {[-38, 38, -16, 16].map((angle, i) => (
      <g key={angle} transform={`translate(0 .42) rotate(${angle})`}>
        <path d="M0 0C-.2 -.2 -.26 -.5 -.2 -.66L-.15 -.62L-.13 -.76L-.07 -.72L-.03 -.88L.02 -.78L.08 -.84L.1 -.7L.17 -.72L.17 -.58L.22 -.54C.24 -.36 .16 -.16 0 0Z" fill={i < 2 ? darken(color, 0.12) : color} />
        <path d="M0 -.08C-.03 -.3 -.03 -.5 0 -.68" fill="none" stroke={i % 2 ? '#8fae5d' : '#f4d27a'} strokeWidth={0.035} strokeLinecap="round" />
      </g>
    ))}
  </>
);

const kingProtea: Head = (color) => (
  <>
    {ring(15, () => pointedPetal(0.5, 0.12, darken(color, 0.16)), 12)}
    {ring(15, () => veinedPetal(0.44, 0.11, color))}
    {ring(13, () => pointedPetal(0.35, 0.1, lighten(color, 0.24)), 8)}
    <circle r={0.21} fill="#f3e3dc" />
    {ring(26, () => <path d="M0 -.04V-.2" stroke="#d9bdb7" strokeWidth={0.012} strokeLinecap="round" />)}
    {ring(16, () => <path d="M0 -.01V-.11" stroke="#ffffff" strokeWidth={0.014} strokeLinecap="round" />, 9)}
  </>
);

const hydrangea: Head = (color) => (
  <>
    <circle r={0.44} fill={darken(color, 0.22)} />
    {Array.from({ length: 34 }, (_, i) => {
      const distance = 0.42 * Math.sqrt((34 - i) / 34);
      const tint = i % 3 === 0 ? color : lighten(color, i % 3 === 1 ? 0.2 : 0.36);
      return (
        <g key={i} transform={`rotate(${i * GOLDEN_ANGLE}) translate(0 ${-distance})`}>
          {ring(4, () => <circle cy={-0.044} r={0.043} fill={tint} />)}
          <circle r={0.014} fill={darken(color, 0.2)} />
        </g>
      );
    })}
  </>
);

const lily: Head = (color) => (
  <>
    {ring(3, () => pointedPetal(0.5, 0.2, darken(color, 0.1)), 60)}
    {ring(3, () => (
      <>
        {pointedPetal(0.5, 0.22, color)}
        <path d="M0 -.08V-.36" stroke={lighten(color, 0.45)} strokeWidth={0.03} strokeLinecap="round" />
      </>
    ))}
    {ring(6, () => (
      <>
        <path d="M0 0V-.2" stroke={lighten(color, 0.6)} strokeWidth={0.014} />
        <ellipse cy={-0.21} rx={0.03} ry={0.016} fill="#7a3b22" />
      </>
    ), 20)}
  </>
);

const carnation: Head = (color) => (
  <>
    <path d={ruffle(0.5, 21, 0.1)} fill={darken(color, 0.14)} />
    {[0.43, 0.35, 0.27, 0.19, 0.11].map((radius, row) => (
      <path key={radius} d={ruffle(radius, 18 - row * 3, 0.16)} transform={`rotate(${row * 13}) translate(${row % 2 ? 0.012 : -0.012} 0)`} fill={row % 2 ? lighten(color, 0.2) : color} />
    ))}
  </>
);

const alstroemeria: Head = (color) => (
  <>
    {ring(3, () => roundPetal(0.5, 0.3, color))}
    {ring(3, (i) => (
      <>
        {pointedPetal(0.48, 0.17, i === 2 ? color : lighten(color, 0.4))}
        {i !== 2 && <path d="M-.03 -.2V-.3M.03 -.17V-.27" stroke={darken(color, 0.5)} strokeWidth={0.018} />}
      </>
    ), 60)}
    <circle r={0.05} fill="#f3d36b" />
  </>
);

const tulip: Head = (color) => (
  <>
    <path d="M-.36 -.44C-.5 .05 -.32 .44 0 .46C.32 .44 .5 .05 .36 -.44C.22 -.34 .1 -.2 0 -.02C-.1 -.2 -.22 -.34 -.36 -.44Z" fill={darken(color, 0.14)} />
    <path d="M0 -.5C-.3 -.2 -.3 .3 0 .46C.3 .3 .3 -.2 0 -.5Z" fill={lighten(color, 0.12)} />
  </>
);

const babysBreath: Head = (color) => (
  <>
    <path d="M0 .5L-.3 -.1M0 .5L.32 0M0 .5V-.3" stroke={STEM_GREEN} strokeWidth={0.04} />
    {[[-0.3, -0.12], [0.32, -0.04], [0, -0.32], [-0.08, 0.06], [0.2, -0.32]].map(([x, y]) => (
      <circle key={`${x}`} cx={x} cy={y} r={0.15} fill={color} stroke={darken(color, 0.14)} strokeWidth={0.025} />
    ))}
  </>
);

const waxflower: Head = (color) => (
  <>
    {ring(5, () => <circle cy={-0.27} r={0.21} fill={color} />)}
    <circle r={0.15} fill={darken(color, 0.38)} />
  </>
);

const statice: Head = (color) => (
  <>
    {[-50, -25, 0, 25, 50].map((angle, i) => (
      <g key={angle} transform={`translate(0 .4) rotate(${angle})`}>
        {roundPetal(0.85, 0.32, i % 2 ? color : lighten(color, 0.2))}
        <circle cy={-0.72} r={0.06} fill="#fbf8ef" />
      </g>
    ))}
  </>
);

const roundLeaf: Head = (color, index) => (
  <>
    <circle r={0.46} fill={index % 3 === 0 ? lighten(color, 0.18) : color} />
    <path d="M0 .4V-.25" stroke={lighten(color, 0.35)} strokeWidth={0.04} strokeLinecap="round" />
  </>
);

const pointedLeaf: Head = (color, index) => (
  <g transform="translate(0 .6)">
    {pointedPetal(1.35, 0.42, index % 2 ? color : lighten(color, 0.12))}
    <path d="M0 -.1V-1.05" stroke={lighten(color, 0.3)} strokeWidth={0.04} strokeLinecap="round" />
  </g>
);

const fern: Head = (color) => (
  <>
    <path d="M0 1.6V-.45" stroke={darken(color, 0.15)} strokeWidth={0.04} />
    {Array.from({ length: 11 }, (_, i) => {
      const length = 0.1 + 0.055 * i;
      return [-1, 1].map((side) => (
        <g key={`${i}${side}`} transform={`translate(0 ${-0.38 + i * 0.17}) rotate(${side * 62})`}>
          {pointedPetal(length, 0.09, i % 2 ? color : lighten(color, 0.12))}
        </g>
      ));
    })}
  </>
);

const peony: Head = (color) => (
  <>
    {ring(8, (i) => <circle cy={-0.29} r={0.21} fill={darken(color, i % 2 ? 0.14 : 0.08)} />)}
    {ring(7, (i) => <circle cy={-0.19} r={0.17} fill={i % 2 ? color : lighten(color, 0.14)} />, 20)}
    {ring(5, () => <path d={ruffle(0.12, 5, 0.2)} transform="translate(0 -.1)" fill={lighten(color, 0.32)} />, 10)}
    <path d={ruffle(0.1, 7, 0.3)} fill={lighten(color, 0.55)} />
  </>
);

const dahlia: Head = (color) => (
  <>
    {[0.5, 0.4, 0.3, 0.2].map((length, layer) => (
      <g key={length}>{ring(14 - layer * 2, () => pointedPetal(length, 0.13, mixLayer(color, layer)), layer * 13)}</g>
    ))}
    <circle r={0.07} fill={darken(color, 0.25)} />
  </>
);

const mixLayer = (color: string, layer: number) => (layer === 0 ? darken(color, 0.12) : lighten(color, (layer - 1) * 0.14));

const ranunculus: Head = (color) => (
  <>
    {ring(6, () => <circle cy={-0.22} r={0.27} fill={darken(color, 0.08)} />)}
    {[0.4, 0.33, 0.26, 0.19, 0.12].map((radius, i) => (
      <circle key={radius} cx={i % 2 ? 0.015 : -0.015} r={radius} fill={i % 2 ? color : lighten(color, 0.26)} />
    ))}
    <circle r={0.055} fill="#8ba35a" />
  </>
);

const daisyMum: Head = (color) => (
  <>
    {ring(20, () => roundPetal(0.5, 0.11, darken(color, 0.1)), 9)}
    {ring(20, () => roundPetal(0.42, 0.11, color))}
    <circle r={0.14} fill="#c9cf62" />
  </>
);

const daffodil: Head = (color) => (
  <>
    {ring(6, () => pointedPetal(0.5, 0.23, lighten(color, 0.25)))}
    <path d={ruffle(0.22, 11, 0.14)} fill="#f0983a" />
    <circle r={0.13} fill="#cf7424" />
  </>
);

const anemone: Head = (color) => (
  <>
    {ring(4, () => roundPetal(0.5, 0.42, darken(color, 0.12)), 45)}
    {ring(4, () => roundPetal(0.5, 0.4, color))}
    <circle r={0.15} fill={lighten(color, 0.62)} />
    {ring(12, () => <circle cy={-0.15} r={0.018} fill="#23262f" />)}
    <circle r={0.085} fill="#23262f" />
  </>
);

const snapdragon: Head = (color, index) => (
  <>
    <ellipse cx={-0.2} cy={-0.12} rx={0.3} ry={0.36} fill={index < 2 ? '#a9bf6b' : lighten(color, 0.3)} />
    <ellipse cx={0.2} cy={-0.12} rx={0.3} ry={0.36} fill={index < 2 ? '#a9bf6b' : lighten(color, 0.3)} />
    <ellipse cy={0.2} rx={0.4} ry={0.3} fill={index < 2 ? '#94ac58' : color} />
  </>
);

const lavenderBud: Head = (color, index) => (
  <ellipse rx={0.34} ry={0.5} fill={index % 3 === 0 ? lighten(color, 0.25) : index % 3 === 1 ? color : darken(color, 0.12)} />
);

const goldenrod: Head = (color) => (
  <>
    <path d="M0 .55C0 .1 -.05 -.2 -.35 -.4M0 .55C.05 .1 .15 -.15 .4 -.25" fill="none" stroke={STEM_GREEN} strokeWidth={0.04} />
    {Array.from({ length: 13 }, (_, i) => {
      const along = i / 12;
      const side = i % 2 ? 1 : -1;
      return <circle key={i} cx={side * (0.04 + along * 0.4)} cy={0.3 - along * 0.68} r={0.115} fill={i % 3 ? color : lighten(color, 0.3)} />;
    })}
  </>
);

const seaHolly: Head = (color) => (
  <>
    {ring(9, () => <path d="M-.05 0L0 -.5L.05 0Z" fill={darken(color, 0.15)} />)}
    {ring(9, () => <path d="M-.05 0L0 -.4L.05 0Z" fill={lighten(color, 0.3)} />, 20)}
    <ellipse cy={-0.04} rx={0.17} ry={0.22} fill={color} />
    <path d="M-.1 -.12H.1M-.14 -.02H.14M-.12 .08H.12" stroke={lighten(color, 0.45)} strokeWidth={0.03} />
  </>
);

const slimLeaf: Head = (color, index) => (
  <g transform="translate(0 .7)">{pointedPetal(1.7, 0.26, index % 2 ? color : lighten(color, 0.24))}</g>
);

const amaryllis: Head = (color) => (
  <>
    {ring(3, () => pointedPetal(0.5, 0.36, darken(color, 0.14)), 60)}
    {ring(3, () => pointedPetal(0.5, 0.38, color))}
    {ring(6, () => pointedPetal(0.22, 0.06, lighten(color, 0.4)))}
    <circle r={0.07} fill="#b9c98a" />
    {ring(5, () => (
      <>
        <path d="M0 0V-.22" stroke={lighten(color, 0.7)} strokeWidth={0.014} />
        <ellipse cy={-0.23} rx={0.026} ry={0.016} fill="#f0d074" />
      </>
    ), 14)}
  </>
);

const lisianthus: Head = (color) => (
  <>
    {ring(5, (i) => <ellipse cy={-0.24} rx={0.24} ry={0.26} fill={i % 2 ? color : lighten(color, 0.14)} />)}
    {ring(4, (i) => <ellipse cy={-0.14} rx={0.17} ry={0.17} fill={lighten(color, i % 2 ? 0.24 : 0.36)} />, 30)}
    <circle r={0.11} fill={darken(color, 0.2)} />
    <circle r={0.055} fill="#dfe08c" />
  </>
);

const delphinium: Head = (color, index) => (
  <>
    {ring(5, (i) => <ellipse cy={-0.25} rx={0.21} ry={0.25} fill={(index + i) % 2 ? color : lighten(color, 0.16)} />)}
    <circle r={0.13} fill="#fbf8ef" />
  </>
);

const hypericum: Head = (color) => (
  <>
    <path d="M0 .5L-.26 -.02M0 .5L.27 .04M0 .5V-.2" stroke={STEM_GREEN} strokeWidth={0.05} />
    {[[-0.27, 0], [0.27, 0.05], [0, -0.26]].map(([x, y]) => (
      <g key={x} transform={`translate(${x} ${y})`}>
        {ring(3, () => pointedPetal(0.3, 0.12, '#7f9a5c'), 60)}
        <ellipse cy={-0.05} rx={0.17} ry={0.21} fill={color} />
        <ellipse cx={-0.05} cy={-0.12} rx={0.04} ry={0.06} fill={lighten(color, 0.45)} />
      </g>
    ))}
  </>
);

const firTwig: Head = (color, index) => (
  <g transform="translate(0 .6)">
    <path d="M0 0V-1.05" stroke={darken(color, 0.3)} strokeWidth={0.05} strokeLinecap="round" />
    {Array.from({ length: 9 }, (_, i) =>
      [-1, 1].map((side) => (
        <path
          key={`${i}${side}`}
          d={`M0 ${-0.05 - i * 0.12}l${side * (0.34 - i * 0.022)} -.2`}
          stroke={(i + index) % 2 ? color : lighten(color, 0.18)}
          strokeWidth={0.075}
          strokeLinecap="round"
        />
      )),
    )}
  </g>
);

const stackedLeaf: Head = (color, index) => (
  <g transform="translate(0 .4)">
    <ellipse cy={-0.42} rx={0.5} ry={0.45} fill={[darken(color, 0.08), color, lighten(color, 0.14), lighten(color, 0.24)][index % 4]} />
    <path d="M0 0V-.7" stroke={lighten(color, 0.4)} strokeWidth={0.035} />
  </g>
);

const unevenLeaf: Head = (color, index) => (
  <g transform={`scale(${0.75 + ((index * 7) % 5) * 0.11})`}>
    <g transform="translate(0 .6)">{pointedPetal(1.15, 0.5, index % 3 ? color : lighten(color, 0.22))}</g>
  </g>
);

const seededSprig: Head = (color, index) =>
  index % 3 === 1 ? (
    <g transform="scale(.9)">
      {[[0, -0.5], [-0.24, -0.32], [0.24, -0.34], [-0.14, -0.08], [0.16, -0.06]].map(([x, y]) => (
        <g key={x}>
          <path d={`M0 .5L${x} ${y}`} stroke={STEM_GREEN} strokeWidth={0.045} />
          <ellipse cx={x} cy={y} rx={0.12} ry={0.15} fill="#a9b878" />
          <path d={`M${x} ${y! - 0.13}v-.09`} stroke="#7d8c52" strokeWidth={0.05} />
        </g>
      ))}
    </g>
  ) : (
    <g transform="translate(0 .7)">{pointedPetal(1.5, 0.42, index % 2 ? color : lighten(color, 0.16))}</g>
  );

const hangingLeaf: Head = (color, index) => (
  <path transform={index % 4 > 1 ? 'scale(-1 1)' : undefined} d="M0 0C-.2 -.5 -.2 -1.1 .22 -1.9C.12 -1.1 .1 -.5 0 0Z" fill={index % 2 ? color : lighten(color, 0.2)} />
);

const smallFlower = (petal: () => ReactNode, count: number, eye: string) => (
  <>
    {ring(count, petal)}
    <circle r={0.09} fill={eye} />
  </>
);

/** What grows on a branch, one unit wide and facing up. */
const BUDS: Record<string, Head> = {
  'pussy-willow': (color, index) => (
    <>
      <ellipse cy={-0.3} rx={0.27} ry={0.5} fill={index % 3 ? color : lighten(color, 0.3)} />
      <ellipse cx={-0.08} cy={-0.38} rx={0.09} ry={0.28} fill={lighten(color, 0.55)} />
      <path d="M-.25 .02C-.2 .3 .2 .3 .25 .02C.1 .1 -.1 .1 -.25 .02Z" fill="#6d4a3a" />
    </>
  ),
  forsythia: (color, index) => smallFlower(() => pointedPetal(0.56, 0.24, index % 2 ? color : lighten(color, 0.2)), 4, darken(color, 0.2)),
  quince: (color, index) => smallFlower(() => roundPetal(0.5, 0.42, index % 2 ? color : lighten(color, 0.14)), 5, '#f3d778'),
  'cherry-blossom': (color, index) => smallFlower(() => roundPetal(0.5, 0.36, index % 2 ? color : lighten(color, 0.35)), 5, darken(color, 0.28)),
  winterberry: (color) => (
    <>
      <circle r={0.46} fill={color} />
      <circle cx={-0.14} cy={-0.16} r={0.12} fill={lighten(color, 0.5)} />
    </>
  ),
};
const BARK: Record<string, string> = { 'curly-willow': '#8a6f4a', 'red-dogwood': '#a5333a' };
const barkOf = (stemId: string) => BARK[stemId] ?? '#76594a';
export const stalkColor = (stem: StemAsset) => {
  if (isBranch(stem.id)) return barkOf(stem.id);
  return stem.role === 'greenery' ? darken(stem.colorHex, 0.12) : STEM_GREEN;
};

function BranchTop({ stem: { id, colorHex, headDiameterCm }, clearCm }: { stem: StemAsset; clearCm: number }) {
  const shape = branchShape(id);
  const twigs = shape.twigs.filter(([start]) => -start![1] < clearCm);
  const buds = shape.buds.filter(({ at }) => -at[1] < clearCm);
  return (
    <g>
      <g fill="none" stroke={barkOf(id)} strokeLinecap="round" strokeLinejoin="round">
        {twigs.map((twig, i) => (
          <path key={i} d={`M${twig.map(([x, y]) => `${x.toFixed(2)} ${(-y).toFixed(2)}`).join('L')}`} strokeWidth={i === 0 ? 0.42 : 0.3} />
        ))}
      </g>
      {buds.map(({ at: [x, y], facing }, i) => (
        <g key={i} transform={`translate(${x} ${-y}) rotate(${(Math.atan2(facing[0], facing[1]) * 180) / Math.PI}) scale(${headDiameterCm})`}>
          {BUDS[id]?.(colorHex, i)}
        </g>
      ))}
    </g>
  );
}

const DRAWINGS: Record<string, Drawing> = {
  'baby-blue-eucalyptus': { head: stackedLeaf, layout: 'stack' },
  'gunnii-eucalyptus': { head: unevenLeaf, layout: 'stack' },
  'seeded-eucalyptus': { head: seededSprig, layout: 'sprig' },
  'willow-eucalyptus': { head: hangingLeaf, layout: 'drape' },
  rose: { head: rose },
  peony: { head: peony },
  dahlia: { head: dahlia },
  amaryllis: { head: amaryllis, layout: 'spray' },
  lisianthus: { head: lisianthus, layout: 'spray' },
  delphinium: { head: delphinium, layout: 'spike' },
  hypericum: { head: hypericum, layout: 'spray' },
  'noble-fir': { head: firTwig, layout: 'sprig' },
  ranunculus: { head: ranunculus },
  snapdragon: { head: snapdragon, layout: 'spike' },
  chrysanthemum: { head: daisyMum, layout: 'spray' },
  daffodil: { head: daffodil },
  anemone: { head: anemone },
  lavender: { head: lavenderBud, layout: 'spike' },
  goldenrod: { head: goldenrod, layout: 'spray' },
  thistle: { head: seaHolly, layout: 'spray' },
  salal: { head: pointedLeaf, layout: 'sprig' },
  olive: { head: slimLeaf, layout: 'sprig' },
  sunflower: { head: sunflower },
  hydrangea: { head: hydrangea },
  gerbera: { head: gerbera },
  'garden-rose': { head: gardenRose },
  'king-protea': { head: kingProtea },
  zinnia: { head: zinnia },
  cosmos: { head: cosmos, layout: 'spray' },
  scabiosa: { head: scabiosa },
  'pompon-dahlia': { head: pomponDahlia },
  'parrot-tulip': { head: parrotTulip },
  lily: { head: lily, layout: 'spray' },
  carnation: { head: carnation },
  alstroemeria: { head: alstroemeria, layout: 'spray' },
  'spray-rose': { head: rose, layout: 'spray' },
  tulip: { head: tulip },
  'babys-breath': { head: babysBreath, layout: 'spray' },
  waxflower: { head: waxflower, layout: 'spray' },
  statice: { head: statice, layout: 'spray' },
  'silver-dollar-eucalyptus': { head: roundLeaf, layout: 'sprig' },
  ruscus: { head: pointedLeaf, layout: 'sprig' },
  'leatherleaf-fern': { head: fern },
};

export const hasDrawing = (stemId: string) => stemId in DRAWINGS || isBranch(stemId);

/** Side heads hang below the tip, so the drawn top of the stem matches the height used for scoring. */
function placeHeadOnStem(index: number, diameter: number, layout: Drawing['layout']) {
  if (index === 0) return { x: 0, y: 0, angle: 0, joinY: 0 };
  const side = index % 2 ? -1 : 1;
  const row = Math.ceil(index / 2);
  if (layout === 'spike') {
    const y = index * diameter * 0.5;
    return { x: side * diameter * 0.34, y, angle: side * 18, joinY: y };
  }
  if (layout === 'sprig') {
    const y = row * diameter * 1.15;
    return { x: side * diameter * 0.6, y, angle: side * 52, joinY: y + diameter * 0.35 };
  }
  if (layout === 'stack') {
    const y = row * diameter * 0.74;
    return { x: side * diameter * 0.42, y, angle: side * (50 + ((index * 11) % 17)), joinY: y + diameter * 0.2 };
  }
  if (layout === 'drape') {
    const y = row * diameter * 0.9;
    return { x: side * diameter * 0.12, y, angle: side * (112 + ((index * 23) % 47)), joinY: y };
  }
  const spacing = Math.max(diameter, 2.6);
  const x = side * spacing * (row % 2 ? 0.8 : 0.5);
  const y = row * spacing * 0.6;
  return { x, y, angle: side * 24, joinY: y + Math.min(spacing * 1.5, 6) };
}

/** Everything at the top of a stem, in cm, pointing up from 0,0. */
/** `clearCm` is the length of stem above the rim. Leaves and twigs further down are stripped, as they rot in water. */
export function Bloom({ stem, clearCm = Infinity }: { stem: StemAsset; clearCm?: number }) {
  if (isBranch(stem.id)) return <BranchTop stem={stem} clearCm={clearCm} />;
  const drawing = DRAWINGS[stem.id];
  if (!drawing) return null;

  const heads = Array.from({ length: stem.headCount }, (_, index) => ({
    index,
    ...placeHeadOnStem(index, stem.headDiameterCm, drawing.layout),
  }))
    .filter(({ index, joinY }) => index === 0 || joinY < clearCm)
    .reverse();

  return (
    <g>
      {heads.map(({ index, x, y, joinY }) => (
        <path key={index} d={`M0 ${joinY}L${x} ${y}`} stroke={STEM_GREEN} strokeWidth={0.25} />
      ))}
      {heads.map(({ index, x, y, angle }) => (
        <g key={index} transform={`translate(${x} ${y}) rotate(${angle}) scale(${stem.headDiameterCm})`}>
          {drawing.head(stem.colorHex, index)}
        </g>
      ))}
    </g>
  );
}

