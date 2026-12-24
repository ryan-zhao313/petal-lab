import { headPosition } from '../../domain/geometry';
import type { PlacedStem, StemAsset } from '../../domain/types';
import { Bloom, stalkColor } from './Bloom';
import { stalkGapCm } from './branchShapes';

interface Props {
  placed: PlacedStem;
  stem: StemAsset;
  /** How far the stem ends below the rim. */
  depthCm: number;
  /** Keeps stem ends inside the vase. Leave out for hand-tied bouquets. */
  footLimitCm?: number;
}

/** The stalk, from its cut end to the bloom. */
export function StemLine({ placed, stem, depthCm, footLimitCm = Infinity }: Props) {
  const head = headPosition(placed, depthCm);
  const slope = Math.tan((placed.tiltDeg * Math.PI) / 180);
  const freeX = placed.rimX - depthCm * slope;
  const footX = Math.max(-footLimitCm, Math.min(footLimitCm, freeX));
  const tilt = (placed.tiltDeg * Math.PI) / 180;
  const gap = Math.min(stalkGapCm(stem.id), head.y);
  return (
    <path
      d={`M${footX} ${depthCm - 0.6}L${placed.rimX} 0L${head.x - gap * Math.sin(tilt)} ${-head.y + gap * Math.cos(tilt)}`}
      fill="none"
      stroke={stalkColor(stem)}
      strokeWidth={Math.max(0.3, stem.stemDiameterMm / 10)}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

export function StemHead({ placed, stem, depthCm }: Props) {
  const head = headPosition(placed, depthCm);
  return (
    <g transform={`translate(${head.x} ${-head.y}) rotate(${placed.tiltDeg})`}>
      <Bloom stem={stem} clearCm={head.y / Math.cos((placed.tiltDeg * Math.PI) / 180)} />
    </g>
  );
}
