import { useId, type CSSProperties, type ReactNode } from 'react';
import { catalog } from '../../domain/catalog';
import { findRibbon, findWrap } from '../../domain/finish';
import { placeHeads, resolveStem } from '../../domain/geometry';
import { stemDepthCm } from '../../domain/placement';
import { recipeOf } from '../../domain/recipe';
import { ROWS, rowOf, type Row } from '../../domain/rows';
import { HAND_TIED_HANDLE } from '../../domain/scoreBouquet';
import { mainLean } from '../../domain/scoreSpiral';
import { STEM_ROLES, type Bouquet, type PlacedStem, type StemAsset } from '../../domain/types';
import { StemHead, StemLeaves, StemLine } from './StemDrawing';
import { VaseBack, VaseFront } from './Vase';
import { footRadiusCm } from './vaseShapes';
import { Bow, insideWrap, WrapBack, WrapFront, wrapAround } from './Wrapping';

export const STAGE_WIDTH_CM = 84;
export const STAGE_HEIGHT_CM = 80;
const TABLE_MARGIN_CM = 5;

export function describeBouquet(bouquet: Bouquet): string {
  const vase = catalog.vases.find(({ id }) => id === bouquet.vaseId);
  const wrap = findWrap(bouquet.wrapId);
  const container = vase ? `Bouquet in a ${vase.name.toLowerCase()}` : `Hand-tied bouquet${wrap ? ` in ${wrap.name.toLowerCase()}` : ''}`;
  const list = recipeOf(bouquet)
    .map(({ name, count }) => `${name} (${count})`)
    .join(', ');
  return `${container}: ${list || 'no stems yet'}`;
}

export function stageViewBox(baseHeightCm: number): string {
  const top = baseHeightCm + TABLE_MARGIN_CM - STAGE_HEIGHT_CM;
  return `${-STAGE_WIDTH_CM / 2} ${top} ${STAGE_WIDTH_CM} ${STAGE_HEIGHT_CM}`;
}

const FRAME_STEP_CM = 6;
const roundUp = (cm: number) => Math.ceil(cm / FRAME_STEP_CM) * FRAME_STEP_CM;

/** A view for the bench that keeps the bouquet large. It grows in steps, so it does not creep with every trim. */
export function frameAround(bouquet: Bouquet): string {
  const vase = catalog.vases.find(({ id }) => id === bouquet.vaseId) ?? null;
  const baseHeightCm = (vase ?? HAND_TIED_HANDLE).heightCm;
  const heads = placeHeads(bouquet.stems, catalog.stems, stemDepthCm(vase));
  const top = Math.max(24, ...heads.map(({ y, stem }) => y + stem.headDiameterCm * 0.7));
  const halfWidth = Math.max(21, (vase?.rimDiameterCm ?? 0) / 2, ...heads.map(({ x, stem }) => Math.abs(x) + stem.headDiameterCm * 0.8));
  const [width, height] = [roundUp(halfWidth * 2 + 3), roundUp(top + baseHeightCm + TABLE_MARGIN_CM + 2)];
  return `${-width / 2} ${baseHeightCm + TABLE_MARGIN_CM - height} ${width} ${height}`;
}

/** A square around the bouquet, so finished designs fill their frame. */
function croppedViewBox(bouquet: Bouquet, baseHeightCm: number): string {
  const vase = catalog.vases.find(({ id }) => id === bouquet.vaseId) ?? null;
  const heads = placeHeads(bouquet.stems, catalog.stems, stemDepthCm(vase));
  const top = Math.max(10, ...heads.map((head) => head.y + head.stem.headDiameterCm));
  const halfWidth = Math.max(12, (vase?.rimDiameterCm ?? 0) / 2 + 2, ...heads.map((head) => Math.abs(head.x) + head.stem.headDiameterCm));
  const size = Math.max(top + baseHeightCm + 3, halfWidth * 2);
  return `${-size / 2} ${baseHeightCm + 3 - size} ${size} ${size}`;
}

const depth = (stem: StemAsset) => -STEM_ROLES.indexOf(stem.role);

/** Row by row from the back. In a row, leaves come before big flowers, and stems the player moved there come last. */
const depthInScene = (placed: PlacedStem, stem: StemAsset) => ROWS.indexOf(rowOf(placed, stem)) * 10 + (placed.row ? 5 : depth(stem));

/** Places in `stems`, the farthest stem first. */
export const inDepthOrder = (stems: readonly PlacedStem[]) =>
  stems
    .map((placed, index) => ({ index, depth: depthInScene(placed, resolveStem(placed, catalog.stems)!) }))
    .toSorted((a, b) => a.depth - b.depth)
    .map(({ index }) => index);

/** How many stems still carry leaves, counting greenery. More than this turns into one green lump. */
const LEAFY_STEMS = 5;

/** Florists strip most flower stems. The biggest flowers keep one set of leaves, and fewer do when there is greenery. */
function keepsLeaves<T extends { stem: StemAsset }>(placedStems: readonly T[]): T[] {
  const greens = placedStems.filter(({ stem }) => stem.role === 'greenery').length;
  const flowers = placedStems.filter(({ stem }) => stem.role === 'focal' || stem.role === 'secondary').toSorted((a, b) => depth(b.stem) - depth(a.stem));
  return flowers.slice(0, Math.max(2, LEAFY_STEMS - greens));
}

interface SceneProps {
  bouquet: Bouquet;
  /** Fades the stalks and leaves of the other rows. */
  row?: Row | null;
  renderHead?: (head: ReactNode, placed: PlacedStem, stem: StemAsset, index: number) => ReactNode;
}

/** The vase and stems, for use inside an svg. */
export function BouquetScene({ bouquet, row = null, renderHead = (head) => head }: SceneProps) {
  const vase = catalog.vases.find(({ id }) => id === bouquet.vaseId) ?? null;
  const baseHeightCm = (vase ?? HAND_TIED_HANDLE).heightCm;
  const depthCm = stemDepthCm(vase);
  const placedStems = bouquet.stems.flatMap((placed, index) => {
    const stem = resolveStem(placed, catalog.stems);
    if (!stem) return [];
    return [{ index, stem, props: { placed, stem, depthCm, footLimitCm: vase && !vase.pins ? footRadiusCm(vase) : undefined } }];
  });

  const wrap = placedStems.length > 0 ? findWrap(bouquet.wrapId) : undefined;
  const ribbon = findRibbon(bouquet.ribbonId);
  const heads = placeHeads(bouquet.stems, catalog.stems, depthCm);
  const wrapShape = wrapAround(heads);
  const wrapId = useId();
  /** Changes when the paper or bow does, or has to grow, and that plays their small settling move again. */
  const rustle = [bouquet.wrapId, bouquet.ribbonId, Math.round(wrapShape.left.reach), Math.round(wrapShape.right.reach)].join(' ');

  const main = mainLean(bouquet.stems.flatMap(({ lean }) => lean ?? []));
  const isCrossed = ({ lean }: PlacedStem) => lean !== undefined && lean !== main;
  const crossedLast = placedStems.toSorted((a, b) => Number(isCrossed(a.props.placed)) - Number(isCrossed(b.props.placed)));
  const backToFront = placedStems.toSorted((a, b) => depthInScene(a.props.placed, a.stem) - depthInScene(b.props.placed, b.stem));

  const fade = (placed: PlacedStem, stem: StemAsset) => (row !== null && rowOf(placed, stem) !== row ? 0.2 : undefined);

  return (
    <>
      <ellipse cy={baseHeightCm} rx={vase ? vase.rimDiameterCm * 0.75 : 9} ry={0.9} fill="#2b4149" fillOpacity={0.16} />
      {vase && <VaseBack vase={vase} />}
      {wrap && (
        <g key={`back ${rustle}`} className="wrap-paper">
          <WrapBack hex={wrap.hex} shape={wrapShape} />
        </g>
      )}
      {crossedLast.map(({ index, stem, props }) => (
        <g key={index} opacity={fade(props.placed, stem)}>
          <StemLine {...props} isCrossed={isCrossed(props.placed)} />
        </g>
      ))}
      {vase && <VaseFront vase={vase} />}
      {wrap && (
        <clipPath id={wrapId}>
          <path d={insideWrap(wrapShape)} />
        </clipPath>
      )}
      <g clipPath={wrap && `url(#${wrapId})`}>
        {keepsLeaves(placedStems).map(({ index, stem, props }) => (
          <g key={index} opacity={fade(props.placed, stem)}>
            <StemLeaves {...props} />
          </g>
        ))}
        {backToFront.map(({ index, stem, props }, order) => (
          <g key={index} className="head" style={{ '--order': order } as CSSProperties}>
            {renderHead(<StemHead {...props} isFar={rowOf(props.placed, stem) === 'back'} />, props.placed, stem, index)}
          </g>
        ))}
      </g>
      {wrap && (
        <g key={`front ${rustle}`} className="wrap-paper">
          <WrapFront hex={wrap.hex} shape={wrapShape} />
        </g>
      )}
      {!vase && placedStems.length > 0 && (
        <g transform={`scale(${wrapShape.bowScale})`}>
          <g key={`bow ${rustle}`} className="wrap-bow">
            <Bow hex={ribbon.hex} isTwine={ribbon.id === 'twine'} />
          </g>
        </g>
      )}
    </>
  );
}

interface DrawingProps {
  bouquet: Bouquet;
  className?: string;
  /** Shows this many centimeters from top to bottom, so bouquets beside each other keep their real sizes. Left out to fill the picture. */
  heightCm?: number;
}

export function BouquetDrawing({ bouquet, className, heightCm }: DrawingProps) {
  const base = catalog.vases.find(({ id }) => id === bouquet.vaseId) ?? HAND_TIED_HANDLE;
  return (
    <svg
      className={className}
      viewBox={heightCm ? `-15 ${base.heightCm + 0.6 - heightCm} 30 ${heightCm}` : croppedViewBox(bouquet, base.heightCm)}
      role="img"
      aria-label={describeBouquet(bouquet)}
    >
      <BouquetScene bouquet={bouquet} />
    </svg>
  );
}
