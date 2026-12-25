import { memo } from 'react';
import type { StemAsset } from '../../domain/types';
import { Bloom, Leaves, portraitOf, Stalk } from './Bloom';
import { stalkGapCm } from './branchShapes';

/** A single stem with its first leaves, scaled so small and large flowers are both easy to see. */
export const StemPortrait = memo(({ stem }: { stem: StemAsset }) => {
  const { viewBox, stalkEnd, clearCm, leafCount } = portraitOf(stem);
  return (
    <svg className="portrait" viewBox={viewBox} aria-hidden="true">
      <Stalk stem={stem} d={`M0 ${stalkGapCm(stem.id)}V${stalkEnd}`} width={stem.stemDiameterMm / 10} />
      <Leaves stem={stem} most={leafCount} />
      <Bloom stem={stem} clearCm={clearCm} />
    </svg>
  );
});
