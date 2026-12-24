import type { StemAsset } from '../../domain/types';
import { Bloom, stalkColor } from './Bloom';
import { isBranch, stalkGapCm } from './branchShapes';

/** A single stem, scaled so small and large flowers are both easy to see. */
export function StemPortrait({ stem }: { stem: StemAsset }) {
  const spread = isBranch(stem.id) ? 20 : stem.headCount === 1 ? stem.headDiameterCm : Math.max(9, stem.headDiameterCm * 2.6);
  const size = spread * 1.35;
  const top = -(stem.headDiameterCm / 2) - size * 0.08;
  return (
    <svg className="portrait" viewBox={`${-size / 2} ${top} ${size} ${size}`} aria-hidden="true">
      <path d={`M0 ${stalkGapCm(stem.id)}V${size}`} stroke={stalkColor(stem)} strokeWidth={stem.stemDiameterMm / 10} />
      <Bloom stem={stem} />
    </svg>
  );
}
