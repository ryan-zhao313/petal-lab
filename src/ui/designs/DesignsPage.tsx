import { useState } from 'react';
import { designs, MOMENTS, SIZES, sizeOf, type Moment, type Size } from '../../domain/designs';
import { encodeGift } from '../../domain/gift';
import { Chips } from '../Chips';
import { BouquetDrawing } from '../drawing/BouquetDrawing';
import { PageHead } from '../PageHead';

const sizes = [{ id: 'all' as const, name: 'Any size' }, ...SIZES.map((size) => ({ id: size, name: size }))];
const choices = [{ id: 'all' as const, name: 'All' }, ...MOMENTS.map((moment) => ({ id: moment, name: moment }))];

const PER_VIEW = 12;

export function DesignsPage() {
  const [moment, setMoment] = useState<Moment | 'all'>('all');
  const [size, setSize] = useState<Size | 'all'>('all');
  const [limit, setLimit] = useState(PER_VIEW);
  const found = designs.filter(({ moments, bouquet }) => (moment === 'all' || moments.includes(moment)) && (size === 'all' || sizeOf(bouquet) === size));
  return (
    <div className="page wide">
      <PageHead title="Designs to learn from" stemIds={['peony', 'hydrangea']}>
        <p className="lead">Open one and make it yours.</p>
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
      </PageHead>
      {found.length === 0 && <p className="designs-empty">None here yet. Try another size.</p>}
      <ul className="designs">
        {found.slice(0, limit).map(({ id, name, lesson, bouquet }) => (
            <li key={id}>
              <a href={`#/remix/${encodeGift({ bouquet, to: '', from: '', note: '' })}`} aria-label={`Open ${name}`}>
                <BouquetDrawing bouquet={bouquet} />
              </a>
              <h2>{name}</h2>
              <p>{lesson}</p>
              <p className="row-note">
                {sizeOf(bouquet)}, {bouquet.stems.length} stems
              </p>
            </li>
          ))}
      </ul>
      {found.length > limit && (
        <p className="page-next">
          <button type="button" className="button" onClick={() => setLimit(limit + PER_VIEW)}>
            Show more
          </button>
        </p>
      )}
    </div>
  );
}
