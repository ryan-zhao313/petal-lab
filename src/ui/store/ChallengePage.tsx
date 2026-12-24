import { useEffect, useState } from 'react';
import { catalog } from '../../domain/catalog';
import {
  basketTotal,
  findBunch,
  formatPrice,
  stockFrom,
  whyCannotAdd,
  type BudgetChallenge,
} from '../../domain/store';
import { Builder } from '../builder/Builder';
import { findStem } from '../builder/builderReducer';
import { StemPortrait } from '../drawing/StemPortrait';
import { markFinished } from '../finished';

const rubric = catalog.rubrics[0]!;
const EMPTY_BOUQUET = { vaseId: 'classic-cylinder', stems: [] };

export function ChallengePage({ challenge }: { challenge: BudgetChallenge }) {
  const [basket, setBasket] = useState<string[]>([]);
  const [hasPaid, setHasPaid] = useState(false);

  if (!hasPaid) {
    return <Shop challenge={challenge} basket={basket} onChange={setBasket} onDone={() => setHasPaid(true)} />;
  }
  return (
    <Builder
      slot={`store:${challenge.id}:${[...basket].sort().join('+')}`}
      rubric={rubric}
      start={EMPTY_BOUQUET}
      stock={stockFrom(basket)}
      renderGuide={({ total }) => (
        <ChallengeGuide challenge={challenge} basket={basket} isPassed={total >= rubric.passScore} onBack={() => setHasPaid(false)} />
      )}
    />
  );
}

interface ShopProps {
  challenge: BudgetChallenge;
  basket: readonly string[];
  onChange: (basket: string[]) => void;
  onDone: () => void;
}

function Shop({ challenge, basket, onChange, onDone }: ShopProps) {
  const total = basketTotal(basket);
  return (
    <div className="page">
      <h1>{challenge.title}</h1>
      <p className="lead">{challenge.brief}</p>
      <ul className="bunches">
        {challenge.bunchIds.map((id) => {
          const bunch = findBunch(id)!;
          const count = basket.filter((item) => item === id).length;
          const problem = whyCannotAdd(basket, id, challenge);
          return (
            <li key={id}>
              <span className="portraits">
                {bunch.contents.map(({ stemId }) => {
                  const stem = findStem(stemId);
                  return stem && <StemPortrait key={stemId} stem={stem} />;
                })}
              </span>
              <h2>{bunch.name}</h2>
              <p>{bunch.contents.map(({ stemId, count: stems }) => `${findStem(stemId)?.name} × ${stems}`).join(', ')}</p>
              <div className="bunch-buy">
                <strong>{formatPrice(bunch.priceCents)}</strong>
                {count > 0 && (
                  <button type="button" className="button quiet" aria-label={`Put back ${bunch.name}`} onClick={() => onChange(basket.toSpliced(basket.lastIndexOf(id), 1))}>
                    Put back
                  </button>
                )}
                <button type="button" className="button" aria-label={`Add ${bunch.name}`} disabled={problem !== null} onClick={() => onChange([...basket, id])}>
                  {problem ?? (count > 0 ? `Add (${count})` : 'Add')}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="checkout">
        <p role="status">
          <strong>{formatPrice(total)}</strong> of {formatPrice(challenge.budgetCents)}, {basket.length} of {challenge.maxBunches} bunches
        </p>
        <button type="button" className="button primary" disabled={basket.length === 0} onClick={onDone}>
          Start arranging
        </button>
      </div>
    </div>
  );
}

interface GuideProps {
  challenge: BudgetChallenge;
  basket: readonly string[];
  isPassed: boolean;
  onBack: () => void;
}

function ChallengeGuide({ challenge, basket, isPassed, onBack }: GuideProps) {
  useEffect(() => {
    if (isPassed) markFinished(challenge.id);
  }, [isPassed, challenge.id]);

  return (
    <section className="guide">
      <h1>{challenge.title}</h1>
      <p>
        You spent {formatPrice(basketTotal(basket))} on {basket.map((id) => findBunch(id)?.name.toLowerCase()).join(', ')}.
      </p>
      {isPassed ? (
        <p className="passed" role="status">
          Challenge passed. <a href="#/store">Pick another</a>
        </p>
      ) : (
        <p className="guide-note">Score {rubric.passScore} to pass. You don't have to use every stem.</p>
      )}
      <button type="button" className="button" onClick={onBack}>
        Change bunches
      </button>
    </section>
  );
}
