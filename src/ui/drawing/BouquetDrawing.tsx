import type { CSSProperties, ReactNode } from 'react';
import { catalog } from '../../domain/catalog';
import { placeHeads } from '../../domain/geometry';
import { HAND_TIED_HANDLE } from '../../domain/scoreBouquet';
import { STEM_ROLES, type Bouquet, type PlacedStem, type StemAsset } from '../../domain/types';
import { StemHead, StemLine } from './StemDrawing';
import { footRadiusCm, VaseBack, VaseFront } from './Vase';

export const STAGE_WIDTH_CM = 84;
export const STAGE_HEIGHT_CM = 80;
const TABLE_MARGIN_CM = 5;

export function describeBouquet({ vaseId, stems }: Bouquet): string {
  const vase = catalog.vases.find(({ id }) => id === vaseId);
  const container = vase ? `Bouquet in a ${vase.name.toLowerCase()}` : 'Hand-tied bouquet';
  const counts = new Map<string, number>();
  for (const { stemId } of stems) {
    const name = catalog.stems.find(({ id }) => id === stemId)?.name;
    if (name) counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  const list = [...counts].map(([name, count]) => `${name} (${count})`).join(', ');
  return `${container}: ${list || 'no stems yet'}`;
}

export function stageViewBox(baseHeightCm: number): string {
  const top = baseHeightCm + TABLE_MARGIN_CM - STAGE_HEIGHT_CM;
  return `${-STAGE_WIDTH_CM / 2} ${top} ${STAGE_WIDTH_CM} ${STAGE_HEIGHT_CM}`;
}

/** A square around the bouquet, so finished designs fill their frame. */
function croppedViewBox(bouquet: Bouquet, baseHeightCm: number): string {
  const heads = placeHeads(bouquet.stems, catalog.stems, baseHeightCm);
  const reach = (head: (typeof heads)[number]) => head.stem.headDiameterCm;
  const top = Math.max(10, ...heads.map((head) => head.y + reach(head)));
  const halfWidth = Math.max(12, ...heads.map((head) => Math.abs(head.x) + reach(head)));
  const size = Math.max(top + baseHeightCm + 3, halfWidth * 2);
  return `${-size / 2} ${baseHeightCm + 3 - size} ${size} ${size}`;
}

/** Leaves go at the back and focal flowers at the front, as in a real bouquet. */
const depth = (stem: StemAsset) => -STEM_ROLES.indexOf(stem.role);

interface SceneProps {
  bouquet: Bouquet;
  renderHead?: (head: ReactNode, placed: PlacedStem, stem: StemAsset, index: number) => ReactNode;
}

/** The vase and stems, for use inside an svg. */
export function BouquetScene({ bouquet, renderHead = (head) => head }: SceneProps) {
  const vase = catalog.vases.find(({ id }) => id === bouquet.vaseId);
  const baseHeightCm = (vase ?? HAND_TIED_HANDLE).heightCm;
  const placedStems = bouquet.stems.flatMap((placed, index) => {
    const stem = catalog.stems.find(({ id }) => id === placed.stemId);
    if (!stem) return [];
    return [{ index, stem, props: { placed, stem, baseHeightCm, footLimitCm: vase && footRadiusCm(vase) } }];
  });

  const backToFront = placedStems.toSorted((a, b) => depth(a.stem) - depth(b.stem));

  return (
    <>
      <ellipse cy={baseHeightCm} rx={vase ? vase.rimDiameterCm * 0.75 : 9} ry={0.9} fill="#2b4149" fillOpacity={0.16} />
      {vase && <VaseBack vase={vase} />}
      {placedStems.map(({ index, props }) => (
        <StemLine key={index} {...props} />
      ))}
      {!vase && placedStems.length > 0 && <Ribbon />}
      {vase && <VaseFront vase={vase} />}
      {backToFront.map(({ index, stem, props }, order) => (
        <g key={index} className="head" style={{ '--order': order } as CSSProperties}>{renderHead(<StemHead {...props} />, props.placed, stem, index)}</g>
      ))}
    </>
  );
}

function Ribbon() {
  return (
    <g fill="#b23a63">
      <path d="M0 0C-5 -4 -7 1 0 .6C7 1 5 -4 0 0Z" />
      <path d="M-.4 .4L-3 6.4L-1.6 6L-.8 7L.4 .6L1.6 6.6L2.6 5.6L3.8 6.2Z" fill="#96304f" />
      <rect x={-2.2} y={-0.9} width={4.4} height={2} rx={0.6} />
    </g>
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
