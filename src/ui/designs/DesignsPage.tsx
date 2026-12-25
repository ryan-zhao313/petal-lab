import { useEffect } from 'react';
import { designs, MOMENTS, SIZES, sizeOf, type Moment, type Size } from '../../domain/designs';
import { bouquetLink } from '../../domain/gift';
import { Chips } from '../Chips';
import { BouquetDrawing } from '../drawing/BouquetDrawing';
import { Icon } from '../Icon';
import { PageHead } from '../PageHead';
import { useGlide } from '../useGlide';
import { isNumber, readVisit, useVisitState, writeVisit } from '../visit';

const sizes = [{ id: 'all' as const, name: 'Any size' }, ...SIZES.map((size) => ({ id: size, name: size }))];
const choices = [{ id: 'all' as const, name: 'All' }, ...MOMENTS.map((moment) => ({ id: moment, name: moment }))];

/** Tall enough for the biggest design. */
const TALLEST_CM = 56;

/** Drawn at first, and again each time the player nears the end of what is there. */
const PER_STRETCH = 12;

const isMoment = (value: unknown): value is Moment | 'all' => choices.some(({ id }) => id === value);
const isSize = (value: unknown): value is Size | 'all' => sizes.some(({ id }) => id === value);

export function DesignsPage() {
  const [moment, setMoment] = useVisitState<Moment | 'all'>('moment', () => 'all', isMoment);
  const [size, setSize] = useVisitState<Size | 'all'>('size', () => 'all', isSize);
  const [limit, setLimit] = useVisitState('limit', () => PER_STRETCH, isNumber);
  const { ref, glideBy, goToStart } = useGlide<HTMLUListElement>();
  useEffect(() => {
    const place = readVisit('place');
    if (isNumber(place)) ref.current!.scrollLeft = place;
  }, [ref]);
  const found = designs.filter(({ moments, bouquet }) => (moment === 'all' || moments.includes(moment)) && (size === 'all' || sizeOf(bouquet) === size));
  const walk = (side: number) => glideBy(side * ref.current!.clientWidth * 0.8);
  const backToStart = () => {
    goToStart();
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
          writeVisit('place', scrollLeft);
          if (limit < found.length && scrollLeft > scrollWidth - 2.5 * clientWidth) setLimit(limit + PER_STRETCH);
        }}
      >
        {found.slice(0, limit).map(({ id, name, lesson, bouquet }) => (
          <li key={id}>
            <a href={bouquetLink('remix', bouquet)} aria-label={`Open ${name}`}>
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
