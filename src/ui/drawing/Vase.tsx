import type { ReactNode } from 'react';
import type { VasePreset } from '../../domain/types';
import { darken, deepen, lighten } from './mixColor';
import { SHADOW } from './Paper';
import { vaseHex, vaseProfile } from './vaseShapes';

const GLASS = '#f1f8fa';
const GLASS_EDGE = '#6fa9bd';
const WATER_LINE = 0.3;

const RIM_COLORS: Record<string, string> = { pitcher: '#3a56a5', 'ginger-jar': '#2f5bb0' };

/** Handles, drawn behind the body. `r` is half the rim and `h` the height. */
const HANDLES: Record<string, (r: number, h: number) => string> = {
  pitcher: (r, h) => `M${r * 0.86} ${h * 0.14}C${r * 2.1} ${h * 0.05} ${r * 2.1} ${h * 0.62} ${r * 1.04} ${h * 0.66}`,
  mug: (r, h) => `M${r * 0.95} ${h * 0.2}C${r * 1.8} ${h * 0.12} ${r * 1.8} ${h * 0.78} ${r * 0.95} ${h * 0.72}`,
  basket: (r, h) => `M${-r * 0.94} ${h * 0.1}C${-r * 0.9} ${-h * 1.15} ${r * 0.9} ${-h * 1.15} ${r * 0.94} ${h * 0.1}`,
};

/** Paint and weave, drawn on the body. */
const PATTERNS: Record<string, (r: number, h: number) => ReactNode> = {
  'ginger-jar': (r, h) => (
    <g fill="none" stroke="#2f5bb0" strokeWidth={0.35} strokeLinecap="round">
      <path d={`M${-r * 1.7} ${h * 0.28}Q0 ${h * 0.34} ${r * 1.7} ${h * 0.28}M${-r * 1.22} ${h * 0.84}Q0 ${h * 0.89} ${r * 1.22} ${h * 0.84}`} />
      <path d={`M${-r * 0.7} ${h * 0.76}C${-r * 0.4} ${h * 0.6} ${r * 0.1} ${h * 0.62} ${r * 0.5} ${h * 0.42}`} />
      <g fill="#2f5bb0" stroke="none">
        {[0, 72, 144, 216, 288].map((turn) => (
          <ellipse key={turn} cy={-1.3} rx={0.75} ry={1.15} transform={`translate(${r * 0.5} ${h * 0.44}) rotate(${turn})`} />
        ))}
        <ellipse cx={-r * 0.62} cy={h * 0.6} rx={1.3} ry={0.6} transform={`rotate(-38 ${-r * 0.62} ${h * 0.6})`} />
        <ellipse cx={-r * 0.06} cy={h * 0.7} rx={1.3} ry={0.6} transform={`rotate(24 ${-r * 0.06} ${h * 0.7})`} />
      </g>
    </g>
  ),
  basket: (r, h) => (
    <g stroke="#a1753f" strokeWidth={0.3} fill="none">
      {[0.2, 0.36, 0.52, 0.68, 0.84].map((y) => (
        <path key={y} d={`M${-r * (1 - y * 0.21)} ${h * y}H${r * (1 - y * 0.21)}`} />
      ))}
      {[-0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75].map((x) => (
        <path key={x} d={`M${r * x} ${h * 0.04}L${r * x * 0.78} ${h}`} strokeDasharray={`${h * 0.16} ${h * 0.16}`} strokeWidth={0.8} />
      ))}
    </g>
  ),
  bottle: (r, h) => (
    <path d={`M${-r * 1.5} ${h * 0.6}Q${-r * 1.8} ${h * 0.72} ${-r * 1.6} ${h * 0.88}`} fill="none" stroke="#86ab9d" strokeWidth={0.5} strokeLinecap="round" />
  ),
};

const pathOf = (side: [number, number][]) => `M${[...side.map(([x, y]) => `${-x} ${y}`), ...side.toReversed().map(([x, y]) => `${x} ${y}`)].join('L')}Z`;

const PIN_HOLDER_WIDTH_CM = 7.6;

function PinHolder({ x, topCm, floorCm }: { x: number; topCm: number; floorCm: number }) {
  const left = x - PIN_HOLDER_WIDTH_CM / 2;
  const plateY = floorCm - 1.5;
  const pinXs = Array.from({ length: 13 }, (_, i) => left + 0.5 + (i * (PIN_HOLDER_WIDTH_CM - 1)) / 12);
  return (
    <g>
      <path d={pinXs.map((pinX) => `M${pinX} ${plateY}V${topCm - 0.3}`).join('')} stroke="#79818a" strokeWidth={0.22} strokeLinecap="round" />
      <rect x={left} y={plateY} width={PIN_HOLDER_WIDTH_CM} height={1.2} rx={0.3} fill="#6b737c" />
    </g>
  );
}

/** Drawn with the rim centre at 0,0 and the base at `heightCm`. */
export function VaseBack({ vase }: { vase: VasePreset }) {
  if (vaseHex(vase) !== null) return null;
  const side = vaseProfile(vase);
  const water = side.filter(([, y]) => y >= vase.heightCm * WATER_LINE).map(([x, y]): [number, number] => [x - 0.35, y - 0.25]);
  return (
    <g>
      <path d={pathOf(side)} fill={GLASS} fillOpacity={0.6} />
      <path d={pathOf(water)} fill="#7cc4dc" fillOpacity={0.42} />
      {vase.pins && <PinHolder x={vase.pins.x} topCm={vase.pins.depthCm} floorCm={vase.heightCm} />}
    </g>
  );
}

export function VaseFront({ vase }: { vase: VasePreset }) {
  const side = vaseProfile(vase);
  const r = vase.rimDiameterCm / 2;
  const h = vase.heightCm;
  const hex = vaseHex(vase);

  if (hex === null) {
    const shine = side.filter(([, y]) => y > h * 0.12 && y < h * 0.62);
    return (
      <g fill="none" stroke={GLASS_EDGE} strokeWidth={0.32} strokeLinejoin="round">
        <path d={pathOf(side)} fill={GLASS} fillOpacity={0.14} />
        <path d={`M${shine.map(([x, y]) => `${-x + 1} ${y}`).join('L')}`} stroke="#ffffff" strokeWidth={0.6} strokeLinecap="round" />
        {vase.id === 'jam-jar' && <path d={`M${-r} .8H${r}M${-r} 1.5H${r}`} strokeWidth={0.22} />}
      </g>
    );
  }
  const body = pathOf(side);
  const handle = HANDLES[vase.id]?.(r, h);
  return (
    <g>
      {handle && <path d={handle} fill="none" stroke={deepen(hex, 0.2)} strokeWidth={1.2} strokeLinecap="round" />}
      <path d={body} fill={SHADOW} opacity={0.14} transform="translate(.3 .25)" />
      <path d={body} fill={hex} />
      <path
        d={`M${side.map(([x, y]) => `${x} ${y}`).join('L')}L${side
          .toReversed()
          .map(([x, y]) => `${x * 0.62} ${y}`)
          .join('L')}Z`}
        fill={deepen(hex, 0.4)}
      />
      {PATTERNS[vase.id]?.(r, h)}
      <ellipse rx={r} ry={Math.min(0.8, r * 0.3)} fill={darken(hex, 0.45)} />
      <path d={`M${-r} 0A${r} ${Math.min(0.8, r * 0.3)} 0 0 0 ${r} 0`} fill="none" stroke={RIM_COLORS[vase.id] ?? lighten(hex, 0.25)} strokeWidth={0.35} />
    </g>
  );
}
