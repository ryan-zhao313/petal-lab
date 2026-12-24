import type { CSSProperties, ReactNode } from 'react';
import { catalog } from '../../domain/catalog';
import { findRibbon, findWrap } from '../../domain/finish';
import { placeHeads, resolveStem } from '../../domain/geometry';
import { stemDepthCm } from '../../domain/placement';
import { recipeOf } from '../../domain/recipe';
import { HAND_TIED_HANDLE } from '../../domain/scoreBouquet';
import { mainLean } from '../../domain/scoreSpiral';
import { STEM_ROLES, type Bouquet, type PlacedStem, type StemAsset } from '../../domain/types';
import { StemHead, StemLeaves, StemLine } from './StemDrawing';
import { VaseBack, VaseFront } from './Vase';
import { footRadiusCm } from './vaseShapes';
import { Bow, WrapBack, WrapFront } from './Wrapping';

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

/** A square around the bouquet, so finished designs fill their frame. */
function croppedViewBox(bouquet: Bouquet, baseHeightCm: number): string {
  const vase = catalog.vases.find(({ id }) => id === bouquet.vaseId) ?? null;
  const heads = placeHeads(bouquet.stems, catalog.stems, stemDepthCm(vase));
  const reach = (head: (typeof heads)[number]) => head.stem.headDiameterCm;
  const top = Math.max(10, ...heads.map((head) => head.y + reach(head)));
  const halfWidth = Math.max(12, (vase?.rimDiameterCm ?? 0) / 2 + 2, ...heads.map((head) => Math.abs(head.x) + reach(head)));
  const size = Math.max(top + baseHeightCm + 3, halfWidth * 2);
  return `${-size / 2} ${baseHeightCm + 3 - size} ${size} ${size}`;
}

/** Leaves go at the back and focal flowers at the front, as in a real bouquet. */
const depth = (stem: StemAsset) => -STEM_ROLES.indexOf(stem.role);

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
  renderHead?: (head: ReactNode, placed: PlacedStem, stem: StemAsset, index: number) => ReactNode;
}

/** The vase and stems, for use inside an svg. */
export function BouquetScene({ bouquet, renderHead = (head) => head }: SceneProps) {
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
  const wrapSize = {
    halfWidth: Math.max(9, ...heads.map(({ x, stem }) => Math.abs(x) + stem.headDiameterCm / 2)) + 1.5,
    height: Math.max(12, (vase?.rimDiameterCm ?? 0) / 2 + 2, ...heads.map(({ y }) => y)),
  };

  const main = mainLean(bouquet.stems.flatMap(({ lean }) => lean ?? []));
  const isCrossed = ({ lean }: PlacedStem) => lean !== undefined && lean !== main;
  const crossedLast = placedStems.toSorted((a, b) => Number(isCrossed(a.props.placed)) - Number(isCrossed(b.props.placed)));
  const backToFront = placedStems.toSorted((a, b) => depth(a.stem) - depth(b.stem));

  return (
    <>
      <ellipse cy={baseHeightCm} rx={vase ? vase.rimDiameterCm * 0.75 : 9} ry={0.9} fill="#2b4149" fillOpacity={0.16} />
      {vase && <VaseBack vase={vase} />}
      {wrap && <WrapBack hex={wrap.hex} size={wrapSize} />}
      {crossedLast.map(({ index, props }) => (
        <StemLine key={index} {...props} isCrossed={isCrossed(props.placed)} />
      ))}
      {vase && <VaseFront vase={vase} />}
      {keepsLeaves(placedStems).map(({ index, props }) => (
        <StemLeaves key={index} {...props} />
      ))}
      {backToFront.map(({ index, stem, props }, order) => (
        <g key={index} className="head" style={{ '--order': order } as CSSProperties}>{renderHead(<StemHead {...props} />, props.placed, stem, index)}</g>
      ))}
      {wrap && <WrapFront hex={wrap.hex} size={wrapSize} />}
      {!vase && placedStems.length > 0 && <Bow hex={ribbon.hex} isTwine={ribbon.id === 'twine'} />}
    </>
  );
}

export function BouquetDrawing({ bouquet, className }: { bouquet: Bouquet; className?: string }) {
  const base = catalog.vases.find(({ id }) => id === bouquet.vaseId) ?? HAND_TIED_HANDLE;
  return (
    <svg className={className} viewBox={croppedViewBox(bouquet, base.heightCm)} role="img" aria-label={describeBouquet(bouquet)}>
      <BouquetScene bouquet={bouquet} />
    </svg>
  );
}
