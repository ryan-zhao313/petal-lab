import { basin, SIDES, type IkebanaStyle } from '../../domain/ikebana';
import { matchMainStems } from '../../domain/scoreIkebana';
import type { Bouquet } from '../../domain/types';

/** Clears the biggest bloom that is likely to sit on the line. */
const LABEL_GAP_CM = 4.5;

/** Where the school's three main stems would reach, on the side each stem already leans to. */
export function SchoolLines({ bouquet, style }: { bouquet: Bouquet; style: IkebanaStyle }) {
  const { x: pinX, depthCm } = basin.pins!;
  return (
    <g className="school-lines">
      {matchMainStems(bouquet, style).map(({ target, match }, i) => {
        const side = Math.sign(match?.placed.tiltDeg ?? 0) || SIDES[i]!;
        const angle = (target.angle * side * Math.PI) / 180;
        const tipX = pinX + Math.sin(angle) * target.lengthCm;
        const tipY = depthCm - Math.cos(angle) * target.lengthCm;
        return (
          <g key={target.name}>
            <path d={`M${pinX} ${depthCm}L${tipX} ${tipY}`} />
            <circle cx={tipX} cy={tipY} r={0.9} />
            <text x={tipX} y={tipY - LABEL_GAP_CM} textAnchor="middle">
              {target.name}
            </text>
          </g>
        );
      })}
    </g>
  );
}
