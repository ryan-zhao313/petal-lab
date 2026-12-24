import { budgetChallenges, formatPrice } from '../../domain/store';
import { useFinished } from '../finished';

export function ChallengeList() {
  const finished = useFinished();
  return (
    <div className="page">
      <h1>Store challenges</h1>
      <p className="lead">Buy a few cheap bunches, then turn them into one good bouquet. Prices are examples.</p>
      <ul className="row-list">
        {budgetChallenges.map(({ id, title, brief, budgetCents, maxBunches }) => (
          <li key={id}>
            <a href={`#/store/${id}`}>
              <span className="price-tag">{formatPrice(budgetCents)}</span>
              <span>
                <strong>{title}</strong>
                <span>
                  {brief} Up to {maxBunches} bunches.
                </span>
              </span>
              {finished.has(id) && <span className="badge">Passed</span>}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
