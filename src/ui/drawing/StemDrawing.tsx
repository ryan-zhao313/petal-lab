import { memo } from 'react';
import { headPosition } from '../../domain/geometry';
import { MAX_TILT_DEGREES } from '../../domain/placement';
import type { PlacedStem, StemAsset } from '../../domain/types';
import { Bloom, Leaves, Stalk } from './Bloom';
import { stalkGapCm } from './branchShapes';
import { SHADOW } from './Paper';

interface Props {
  placed: PlacedStem;
  stem: StemAsset;
  /** How far the stem ends below the rim. */
  depthCm: number;
  /** Keeps stem ends inside the vase. Leave out for hand-tied bouquets. */
  footLimitCm?: number;
}

/** Half the width of a hand-tied bunch at the tie and at the cut ends, for the widest lean. */
const TIE_HALF_WIDTH_CM = 1.4;
const FOOT_HALF_WIDTH_CM = 7;
/** The spiral sweeps a little to one side. A crossed stem kicks out past the bunch on the other side, so a flip is easy to see. */
const SPIRAL_SWING_CM = 2;
const CROSSED_SWING_CM = 9;

function handTiedStem({ tiltDeg, lean }: PlacedStem, isCrossed: boolean) {
  const side = tiltDeg / MAX_TILT_DEGREES;
  const direction = lean === 'cw' ? -1 : 1;
  if (isCrossed) return { tieX: -direction * TIE_HALF_WIDTH_CM, freeX: direction * CROSSED_SWING_CM + side * 3 };
  return { tieX: side * TIE_HALF_WIDTH_CM, freeX: direction * SPIRAL_SWING_CM + side * FOOT_HALF_WIDTH_CM };
}

interface HeadProps extends Props {
  /** In the back row, which is a little paler. */
  isFar?: boolean;
}

/** The stalk, from its cut end to the bloom. Remembered, like the parts below, so a drag redraws only the stem that moves. */
export const StemLine = memo(({ placed, stem, depthCm, footLimitCm = Infinity, isCrossed = false }: Props & { isCrossed?: boolean }) => {
  const head = headPosition(placed, depthCm);
  const tilt = (placed.tiltDeg * Math.PI) / 180;
  const { tieX, freeX } = placed.lean ? handTiedStem(placed, isCrossed) : { tieX: placed.rimX, freeX: placed.rimX - depthCm * Math.tan(tilt) };
  const footX = Math.max(-footLimitCm, Math.min(footLimitCm, freeX));
  const gap = Math.min(stalkGapCm(stem.id), head.y);
  return (
    <Stalk
      stem={stem}
      d={`M${footX} ${depthCm - 0.6}L${tieX} 0L${head.x - gap * Math.sin(tilt)} ${-head.y + gap * Math.cos(tilt)}`}
      width={Math.max(0.3, stem.stemDiameterMm / 10)}
    />
  );
});

function StemTop({ placed, stem, depthCm, isFar, part: Part }: HeadProps & { part: typeof Bloom }) {
  const head = headPosition(placed, depthCm);
  return (
    <g transform={`translate(${head.x} ${-head.y}) rotate(${placed.tiltDeg})`}>
      <Part stem={stem} isFar={isFar} clearCm={head.y / Math.cos((placed.tiltDeg * Math.PI) / 180)} />
    </g>
  );
}

export const StemHead = memo((props: HeadProps) => {
  const head = headPosition(props.placed, props.depthCm);
  const hasShadow = !props.isFar && props.stem.headCount === 1;
  return (
    <>
      {hasShadow && <circle cx={head.x + 0.3} cy={-head.y + 1} r={props.stem.headDiameterCm * 0.46} fill={SHADOW} opacity={0.2} />}
      <StemTop {...props} part={Bloom} />
    </>
  );
});
const TopLeaves = (props: { stem: StemAsset; clearCm?: number }) => <Leaves {...props} most={1} />;
export const StemLeaves = memo((props: Props) => <StemTop {...props} part={TopLeaves} />);
