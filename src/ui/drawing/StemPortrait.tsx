import type { StemAsset } from '../../domain/types';
import { Bloom, STEM_GREEN } from './Bloom';

/** A single stem, scaled so small and large flowers are both easy to see. */
export function StemPortrait({ stem }: { stem: StemAsset }) {
  const spread = stem.headCount === 1 ? stem.headDiameterCm : Math.max(9, stem.headDiameterCm * 2.6);
  const size = spread * 1.35;
  const top = -(stem.headDiameterCm / 2) - size * 0.08;
  return (
    <svg className="portrait" viewBox={`${-size / 2} ${top} ${size} ${size}`} aria-hidden="true">
      <path d={`M0 0V${size}`} stroke={STEM_GREEN} strokeWidth={stem.stemDiameterMm / 10} />
      <Bloom stem={stem} />
    </svg>
  );
}
