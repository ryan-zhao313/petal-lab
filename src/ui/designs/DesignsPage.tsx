import { designs } from '../../domain/designs';
import { encodeGift } from '../../domain/gift';
import { recipeOf } from '../../domain/recipe';
import { BouquetDrawing } from '../drawing/BouquetDrawing';

export function DesignsPage() {
  return (
    <div className="page">
      <h1>Designs to learn from</h1>
      <p className="lead">Open one to see how it is built, then change it until it is yours.</p>
      <ul className="designs">
        {designs.map(({ id, name, occasion, lesson, bouquet }) => (
          <li key={id}>
            <a href={`#/remix/${encodeGift({ bouquet, to: '', from: '', note: '' })}`} aria-label={`Open ${name}`}>
              <BouquetDrawing bouquet={bouquet} />
            </a>
            <h2>{name}</h2>
            <p className="design-occasion">{occasion}</p>
            <p>{lesson}</p>
            <p className="design-recipe">
              {recipeOf(bouquet)
                .map(({ name: stem, count }) => `${stem} × ${count}`)
                .join(', ')}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
