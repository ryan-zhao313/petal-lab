import type { VasePreset } from '../../domain/types';

const GLASS = '#eef7f7';
const GLASS_EDGE = '#7f9ea3';

/** Drawn with the rim centre at 0,0 and the base at `heightCm`. */
export function VaseBack({ vase }: { vase: VasePreset }) {
  if (!isGlass(vase.id)) return null;
  const r = vase.rimDiameterCm / 2;
  return (
    <g>
      <path d={outline(vase)} fill={GLASS} fillOpacity={0.55} />
      <rect x={-r + 0.3} y={vase.heightCm * 0.3} width={vase.rimDiameterCm - 0.6} height={vase.heightCm * 0.7 - 0.5} rx={0.9} fill="#b5d5da" fillOpacity={0.6} />
    </g>
  );
}

export function VaseFront({ vase }: { vase: VasePreset }) {
  const r = vase.rimDiameterCm / 2;
  const h = vase.heightCm;
  if (isGlass(vase.id)) {
    return (
      <g fill="none" stroke={GLASS_EDGE} strokeWidth={0.35} strokeLinejoin="round">
        <path d={outline(vase)} fill={GLASS} fillOpacity={0.18} />
        <path d={`M${-r + 1.1} 2.4V${h * 0.6}`} stroke="#ffffff" strokeWidth={0.6} strokeLinecap="round" />
        {vase.id === 'jam-jar' && <path d={`M${-r} 1.1H${r}M${-r} 2.1H${r}`} strokeWidth={0.25} />}
      </g>
    );
  }
  const [fill, shade] = vase.id === 'low-bowl' ? ['#f4efe9', '#d9cfc6'] : ['#5b7fa6', '#476689'];
  return (
    <g>
      <path d={outline(vase)} fill={fill} />
      <ellipse rx={r} ry={Math.min(0.7, r * 0.3)} fill={shade} />
    </g>
  );
}

/** How far stem ends can spread at the bottom of the vase. */
export function footRadiusCm({ id, rimDiameterCm }: VasePreset): number {
  return isGlass(id) ? rimDiameterCm / 2 - 0.6 : rimDiameterCm * 0.18;
}

const isGlass = (id: string) => id === 'classic-cylinder' || id === 'jam-jar';

function outline({ id, rimDiameterCm, heightCm: h }: VasePreset): string {
  const r = rimDiameterCm / 2;
  switch (id) {
    case 'bud-vase':
      return `M${-r} 0C${-r * 0.8} ${h * 0.3} ${-r * 2.9} ${h * 0.45} ${-r * 2.7} ${h * 0.75}Q${-r * 2.5} ${h} ${-r * 1.5} ${h}H${r * 1.5}Q${r * 2.5} ${h} ${r * 2.7} ${h * 0.75}C${r * 2.9} ${h * 0.45} ${r * 0.8} ${h * 0.3} ${r} 0Z`;
    case 'low-bowl':
      return `M${-r} 0C${-r} ${h * 0.7} ${-r * 0.7} ${h} ${-r * 0.4} ${h}H${r * 0.4}C${r * 0.7} ${h} ${r} ${h * 0.7} ${r} 0Z`;
    default:
      return `M${-r} 0V${h - 1.2}Q${-r} ${h} ${-r + 1.2} ${h}H${r - 1.2}Q${r} ${h} ${r} ${h - 1.2}V0Z`;
  }
}
