import type { VasePreset } from '../../domain/types';
import { darken, lighten } from './mixColor';
import { vaseHex, vaseProfile } from './vaseShapes';

const GLASS = '#f1f8fa';
const GLASS_EDGE = '#8b9fb5';
const WATER_LINE = 0.3;

const pathOf = (side: [number, number][]) =>
  `M${[...side.map(([x, y]) => `${-x} ${y}`), ...side.toReversed().map(([x, y]) => `${x} ${y}`)].join('L')}Z`;

/** Drawn with the rim centre at 0,0 and the base at `heightCm`. */
export function VaseBack({ vase }: { vase: VasePreset }) {
  if (vaseHex(vase) !== null) return null;
  const side = vaseProfile(vase);
  const water = side.filter(([, y]) => y >= vase.heightCm * WATER_LINE).map(([x, y]): [number, number] => [x - 0.35, y - 0.25]);
  return (
    <g>
      <path d={pathOf(side)} fill={GLASS} fillOpacity={0.6} />
      <path d={pathOf(water)} fill="#a9cbe0" fillOpacity={0.5} />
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
  return (
    <g>
      {vase.id === 'pitcher' && (
        <path d={`M${r * 0.86} ${h * 0.14}C${r * 2.1} ${h * 0.05} ${r * 2.1} ${h * 0.62} ${r * 1.04} ${h * 0.66}`} fill="none" stroke={darken(hex, 0.1)} strokeWidth={1.1} strokeLinecap="round" />
      )}
      <path d={pathOf(side)} fill={hex} />
      <path d={`M${side.map(([x, y]) => `${x} ${y}`).join('L')}L${side.toReversed().map(([x, y]) => `${x * 0.62} ${y}`).join('L')}Z`} fill={darken(hex, 0.09)} />
      <ellipse rx={r} ry={Math.min(0.8, r * 0.3)} fill={darken(hex, 0.22)} />
      <path d={`M${-r} 0A${r} ${Math.min(0.8, r * 0.3)} 0 0 0 ${r} 0`} fill="none" stroke={vase.id === 'pitcher' ? '#47578c' : lighten(hex, 0.35)} strokeWidth={0.35} />
    </g>
  );
}
