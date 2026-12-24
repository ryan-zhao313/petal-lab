import { useState } from 'react';
import { catalog } from '../../domain/catalog';
import { findBunch, stockFrom, type Challenge } from '../../domain/store';
import { Builder } from '../builder/Builder';
import { findStem } from '../builder/builderReducer';
import { PageHead } from '../PageHead';
import { markFinished } from '../savedIds';
import { BunchPicture } from './ChallengeList';

const rubric = catalog.rubrics[0]!;
const EMPTY_BOUQUET = { vaseId: 'classic-cylinder', stems: [] };

export function ChallengePage({ challenge }: { challenge: Challenge }) {
  const [basket, setBasket] = useState<string[]>([]);
  const [isArranging, setIsArranging] = useState(false);

  if (!isArranging) {
    return <Buckets challenge={challenge} basket={basket} onChange={setBasket} onDone={() => setIsArranging(true)} />;
  }
  return (
    <Builder
      slot={`store:${challenge.id}:${[...basket].sort().join('+')}`}
      rubric={rubric}
      start={EMPTY_BOUQUET}
      stock={stockFrom(basket)}
      renderGuide={({ total }) => <ChallengeGuide challenge={challenge} total={total} onBack={() => setIsArranging(false)} />}
    />
  );
}

interface BucketsProps {
  challenge: Challenge;
  basket: readonly string[];
  onChange: (basket: string[]) => void;
  onDone: () => void;
}

function Buckets({ challenge: { title, brief, bunchIds, maxBunches }, basket, onChange, onDone }: BucketsProps) {
  const isFull = basket.length >= maxBunches;
  return (
    <div className="page">
      <PageHead title={title}>
        <p className="lead">{brief}</p>
      </PageHead>
      <ul className="bunches">
        {bunchIds.map((id) => {
          const { name, contents } = findBunch(id)!;
          const inside = contents.length === 1 ? `${contents[0]!.count} stems` : contents.map(({ stemId, count }) => `${count} ${findStem(stemId)?.name.toLowerCase()}`).join(', ');
          return (
            <li key={id}>
              <button type="button" aria-label={`Add ${name} ${inside}`} disabled={isFull} onClick={() => onChange([...basket, id])}>
                <BunchPicture bunchId={id} />
                <strong>{name}</strong>{' '}
                <span>{inside}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="basket">
        <ul aria-label="Your basket">
          {Array.from({ length: maxBunches }, (_, place) => {
            const id = basket[place];
            return (
              <li key={place}>
                {id && (
                  <button type="button" aria-label={`Put back ${findBunch(id)!.name}`} onClick={() => onChange(basket.toSpliced(place, 1))}>
                    <BunchPicture bunchId={id} />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
        <p role="status">{isFull ? 'Your basket is full. Tap a bunch in it to put it back.' : `${basket.length} of ${maxBunches} picked`}</p>
        <button type="button" className="button primary" disabled={basket.length === 0} onClick={onDone}>
          Start arranging
        </button>
      </div>
    </div>
  );
}

function ChallengeGuide({ challenge, total, onBack }: { challenge: Challenge; total: number; onBack: () => void }) {
  const [isDone, setIsDone] = useState(false);
  const isGoodEnough = total >= rubric.passScore;

  function finish() {
    markFinished(challenge.id);
    setIsDone(true);
  }

  return (
    <section className="guide">
      <h1>{challenge.title}</h1>
      <p>{challenge.brief}</p>
      <div className="guide-actions">
        {isDone ? (
          <>
            <p className="passed" role="status">
              All done. You finished with {total} points!
            </p>
            <a className="button primary" href="#/store">
              Choose a new challenge
            </a>
            <button type="button" className="button" onClick={() => setIsDone(false)}>
              Keep arranging
            </button>
          </>
        ) : (
          <>
            <p className="guide-note">
              {isGoodEnough ? "Finish whenever you're happy with it." : `You can finish from ${rubric.passScore} points.`} You don't have to use every stem.
            </p>
            <button type="button" className="button primary" disabled={!isGoodEnough} onClick={finish}>
              Finish challenge
            </button>
            <button type="button" className="button" onClick={onBack}>
              Change bunches
            </button>
          </>
        )}
      </div>
    </section>
  );
}
