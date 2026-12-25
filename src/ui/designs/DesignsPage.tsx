import { useState } from 'react';
import { designs, MOMENTS, SIZES, sizeOf, type Moment, type Size } from '../../domain/designs';
import { encodeGift } from '../../domain/gift';
import { Chips } from '../Chips';
import { BouquetDrawing } from '../drawing/BouquetDrawing';
import { Icon } from '../Icon';
import { PageHead } from '../PageHead';
import { useGlide } from '../useGlide';

const sizes = [{ id: 'all' as const, name: 'Any size' }, ...SIZES.map((size) => ({ id: size, name: size }))];
const choices = [{ id: 'all' as const, name: 'All' }, ...MOMENTS.map((moment) => ({ id: moment, name: moment }))];

/** Tall enough for the biggest design. */
const TALLEST_CM = 56;

/** Drawn at first, and again each time the player nears the end of what is there. */
const PER_STRETCH = 12;

export function DesignsPage() {
  const [moment, setMoment] = useState<Moment | 'all'>('all');
  const [size, setSize] = useState<Size | 'all'>('all');
  const [limit, setLimit] = useState(PER_STRETCH);
  const { ref, glideBy } = useGlide<HTMLUListElement>();
  const found = designs.filter(({ moments, bouquet }) => (moment === 'all' || moments.includes(moment)) && (size === 'all' || sizeOf(bouquet) === size));
  const walk = (side: number) => glideBy(side * ref.current!.clientWidth * 0.8);
  const backToStart = () => {
    ref.current!.scrollLeft = 0;
    setLimit(PER_STRETCH);
  };
  return (
    <div className="page counter-page">
      <PageHead title="Designs">
        <p className="lead">Walk along the counter. Open one and change it.</p>
      </PageHead>
      <div className="filters">
        <Chips
          label="For"
          options={choices}
          value={moment}
          onChange={(id) => {
            setMoment(id);
            backToStart();
          }}
        />
        <Chips
          label="Size"
          options={sizes}
          value={size}
          onChange={(id) => {
            setSize(id);
            backToStart();
          }}
        />
        <div className="counter-walk">
          <button type="button" className="icon-button" aria-label="Walk back" onClick={() => walk(-1)}>
            <Icon name="back" />
          </button>
          <button type="button" className="icon-button" aria-label="Walk on" onClick={() => walk(1)}>
            <Icon name="next" />
          </button>
        </div>
      </div>
      <ul
        className="counter"
        ref={ref}
        onScroll={({ currentTarget: { scrollLeft, scrollWidth, clientWidth } }) => {
          if (limit < found.length && scrollLeft > scrollWidth - 2.5 * clientWidth) setLimit(limit + PER_STRETCH);
        }}
      >
        {found.slice(0, limit).map(({ id, name, lesson, bouquet }) => (
          <li key={id}>
            <a href={`#/remix/${encodeGift({ bouquet, to: '', from: '', note: '' })}`} aria-label={`Open ${name}`}>
              <BouquetDrawing bouquet={bouquet} heightCm={TALLEST_CM} />
            </a>
            <h2>{name}</h2>
            <p>{lesson}</p>
          </li>
        ))}
        {found.length === 0 && <li className="designs-empty">None here yet. Try another size.</li>}
      </ul>
    </div>
  );
}
