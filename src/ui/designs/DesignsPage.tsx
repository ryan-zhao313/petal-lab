import { useState, type CSSProperties } from 'react';
import { designs, MOMENTS, SIZES, sizeOf, type Moment, type Size } from '../../domain/designs';
import { encodeGift } from '../../domain/gift';
import { Chips } from '../Chips';
import { BouquetDrawing } from '../drawing/BouquetDrawing';
import { PAPERS, plantHills } from '../drawing/walls';
import { PageHead } from '../PageHead';
import { useIsPhone } from '../useIsPhone';

const sizes = [{ id: 'all' as const, name: 'Any size' }, ...SIZES.map((size) => ({ id: size, name: size }))];
const choices = [{ id: 'all' as const, name: 'All' }, ...MOMENTS.map((moment) => ({ id: moment, name: moment }))];

/** Twelve bouquets, on a wide screen and on a phone alike. */
const PER_VIEW = 12;

/** Tall enough for the biggest design. */
const TALLEST_CM = 56;

/** How far below the highest crest each bouquet stands, in rem. */
const CRESTS = [
  [1.8, 0.2, 1.1, 3],
  [2.6, 1.9, 0.3, 1.2],
  [0.4, 1.6, 2.7, 1],
] as const;

const crestOf = (hill: number, perHill: number) => CRESTS[hill % CRESTS.length]!.slice(0, perHill);

/** The top edge of a hill, passing under every bouquet on it. The box is 100 wide and 8 rem tall. */
function hillPath(crest: readonly number[]): string {
  const step = 100 / crest.length;
  const points = [[-step / 2, crest[0]! + 1.6], ...crest.map((y, i) => [step * (i + 0.5), y]), [100 + step / 2, crest.at(-1)! + 1]] as [number, number][];
  const curves = points.slice(1).map(([x, y], i) => `C${points[i]![0] + step / 2} ${points[i]![1]} ${x - step / 2} ${y} ${x} ${y}`);
  return `M${points[0]![0]} ${points[0]![1]}${curves.join('')}V8.2H${points[0]![0]}Z`;
}

export function DesignsPage() {
  const [moment, setMoment] = useState<Moment | 'all'>('all');
  const [size, setSize] = useState<Size | 'all'>('all');
  const [limit, setLimit] = useState(PER_VIEW);
  const found = designs.filter(({ moments, bouquet }) => (moment === 'all' || moments.includes(moment)) && (size === 'all' || sizeOf(bouquet) === size));
  const perHill = useIsPhone() ? 2 : 4;
  const hills = plantHills(found, perHill).slice(0, limit / perHill);
  return (
    <div className="page designs-page">
      <PageHead title="Designs">
        <p className="lead">Open one and change it. They are all drawn to the same scale.</p>
      </PageHead>
      <div className="filters">
        <Chips
          label="For"
          options={choices}
          value={moment}
          onChange={(id) => {
            setMoment(id);
            setLimit(PER_VIEW);
          }}
        />
        <Chips
          label="Size"
          options={sizes}
          value={size}
          onChange={(id) => {
            setSize(id);
            setLimit(PER_VIEW);
          }}
        />
      </div>
      {found.length === 0 && <p className="designs-empty">None here yet. Try another size.</p>}
      {hills.map(({ behind, planted }, h) => {
        const crest = crestOf(h, perHill);
        const ground = PAPERS[(h + 2) % PAPERS.length];
        return (
          <section key={h} className="hill" style={{ '--behind': behind, '--ground': ground } as CSSProperties}>
            <svg viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true">
              <path d={hillPath(crest)} />
            </svg>
            <ul>
              {planted.map(({ id, name, lesson, bouquet }, i) => (
                <li key={id} style={{ '--drop': `${crest[i]}rem` } as CSSProperties}>
                  <a href={`#/remix/${encodeGift({ bouquet, to: '', from: '', note: '' })}`} aria-label={`Open ${name}`}>
                    <BouquetDrawing bouquet={bouquet} heightCm={TALLEST_CM} />
                  </a>
                  <h2>{name}</h2>
                  <p>{lesson}</p>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      {hills.length > 0 && (
        <p className="last-hill" style={{ background: PAPERS[(hills.length + 1) % PAPERS.length] }}>
          {found.length > limit && (
            <button type="button" className="button" onClick={() => setLimit(limit + PER_VIEW)}>
              Show more
            </button>
          )}
        </p>
      )}
    </div>
  );
}
