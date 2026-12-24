import { catalog } from '../../domain/catalog';
import { Bloom } from './Bloom';
import { Paper, SHADOW } from './Paper';
import { leaf, petalPath, polar, sheet, strip, type Piece, type Pt } from './paperShapes';

const peony = catalog.stems.find(({ id }) => id === 'peony')!;

const POT = '#b4532f';
const GREENS = ['#93cc8b', '#74b87a'] as const;

/** Heights in cm at which the plant grows its leaves, lowest first. */
const LEAF_HEIGHTS = [2.5, 5.5, 8.5, 11.5];

/** The bud opens a step at each level the coach names. */
function budPieces(total: number, [x, y]: Pt): Piece[] {
  const petal = (angle: number, length: number, width: number) => petalPath([x, y + 1], polar(length, angle, [x, y + 1]), width, { peak: 0.6 });
  const sepals = sheet([-38, 38].map((angle) => petal(angle, 2.6, 0.8)).join(''), GREENS[1], 0.15);
  if (total < 45) return [sheet(petal(0, 3.6, 1.2), GREENS[0], 0.2), sepals];
  if (total < 70) return [sheet(petal(-14, 5.4, 1.6) + petal(14, 5.4, 1.6), '#f7a3b8', 0.2), sheet(petal(0, 5.2, 1.6), '#ee7f9b', 0.2), sepals];
  return [
    sheet([-50, 50, 0].map((angle) => petal(angle, 6.4, 2)).join(''), '#f9b6c7', 0.25),
    sheet([-26, 26].map((angle) => petal(angle, 6.2, 2)).join(''), '#f394ad', 0.25),
    sheet(petal(0, 4.8, 1.9), '#ee7f9b', 0.2),
    sepals,
  ];
}

/** A potted peony that grows with the score and opens fully at 90. The number is on the pot. */
export function ScorePlant({ total }: { total: number }) {
  const height = total === 0 ? 0 : 4 + total / 8;
  const leaves = LEAF_HEIGHTS.filter((at) => at < height - 1).map((at, i) => {
    const side = i % 2 ? 1 : -1;
    return leaf([0, -at], [side * 6, -at - 3], 1.35, GREENS[i % 2]!, { bend: side * 0.8 });
  });
  return (
    <div className="score-plant">
      <svg viewBox="-14 -23 28 37" aria-hidden="true">
        <ellipse cy={13.2} rx={9} ry={0.7} fill={SHADOW} opacity={0.16} />
        <path d="M-7.4 0H7.4L6 1.5H-6Z" fill="#5d4032" />
        {total > 0 && <Paper pieces={[strip(`M0 1L0 ${-height}`, GREENS[1], 0.75), ...leaves, ...(total < 90 ? budPieces(total, [0, -height]) : [])]} />}
        {total >= 90 && (
          <g transform={`translate(0 ${-height - 0.5})`}>
            <Bloom stem={peony} />
          </g>
        )}
        <path d="M-7.2 2H7.2L5.6 13H-5.6Z" fill={POT} />
        <path d="M-8.4 0.6H8.4V3.6H-8.4Z" fill="#c96a42" />
      </svg>
      <strong>{total}</strong>
    </div>
  );
}
