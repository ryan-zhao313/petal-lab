import { headPosition } from '../../domain/geometry';
import type { PlacedStem, StemAsset } from '../../domain/types';
import { Bloom, Leaves, Stalk } from './Bloom';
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
    <Stalk
      stem={stem}
      d={`M${footX} ${depthCm - 0.6}L${placed.rimX} 0L${head.x - gap * Math.sin(tilt)} ${-head.y + gap * Math.cos(tilt)}`}
      width={Math.max(0.3, stem.stemDiameterMm / 10)}
    />
  );
}

function StemTop({ placed, stem, depthCm, part: Part }: Props & { part: typeof Bloom }) {
  const head = headPosition(placed, depthCm);
  return (
    <g transform={`translate(${head.x} ${-head.y}) rotate(${placed.tiltDeg})`}>
      <Part stem={stem} clearCm={head.y / Math.cos((placed.tiltDeg * Math.PI) / 180)} />
    </g>
  );
}

export const StemHead = (props: Props) => <StemTop {...props} part={Bloom} />;
const TopLeaves = (props: { stem: StemAsset; clearCm?: number }) => <Leaves {...props} most={1} />;
export const StemLeaves = (props: Props) => <StemTop {...props} part={TopLeaves} />;
