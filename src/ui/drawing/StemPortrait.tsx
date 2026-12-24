import { memo } from 'react';
import type { StemAsset } from '../../domain/types';
import { Bloom, Leaves, portraitFrame, Stalk } from './Bloom';
import { stalkGapCm } from './branchShapes';

/** A single stem with its first leaves, scaled so small and large flowers are both easy to see. */
export const StemPortrait = memo(({ stem }: { stem: StemAsset }) => {
  const { x, y, size } = portraitFrame(stem);
  return (
    <svg className="portrait" viewBox={`${x} ${y} ${size} ${size}`} aria-hidden="true">
      <Stalk stem={stem} d={`M0 ${stalkGapCm(stem.id)}V${size}`} width={stem.stemDiameterMm / 10} />
      <Leaves stem={stem} clearCm={size + y + 0.8} />
      <Bloom stem={stem} />
    </svg>
  );
});
