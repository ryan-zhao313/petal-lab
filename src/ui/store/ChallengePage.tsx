import { catalog } from '../../domain/catalog';
import { challengePicture } from '../../domain/pictures';
import { findBunch, stockFrom, type Challenge } from '../../domain/store';
import { Builder } from '../builder/Builder';
import { useStepStart } from '../focusHeading';
import { PageHead } from '../PageHead';
import { markFinished } from '../savedIds';
import { isTrueOrFalse, useVisitState } from '../visit';
import { BucketPicture, BunchPicture } from './ChallengeList';
import { describeContents } from './describeContents';
import { FinishGuide } from './FinishGuide';

const rubric = catalog.rubrics[0]!;

export function ChallengePage({ challenge }: { challenge: Challenge }) {
  const isBasket = (value: unknown): value is string[] =>
    Array.isArray(value) && value.length <= challenge.maxBunches && value.every((id) => challenge.bunchIds.includes(id as string));
  const [basket, setBasket] = useVisitState('basket', () => [], isBasket);
  const [isArranging, setIsArranging] = useVisitState('is-arranging', () => false, isTrueOrFalse);
  useStepStart(isArranging);

  if (!isArranging) {
    return <Buckets challenge={challenge} basket={basket} onChange={setBasket} onDone={() => setIsArranging(true)} />;
  }
  return (
    <Builder
      slot={`store:${challenge.id}:${[...basket].sort().join('+')}`}
      rubric={rubric}
      start={{ vaseId: challengePicture(challenge.id).vaseId, stems: [] }}
      stock={stockFrom(basket)}
      renderGuide={({ total }) => (
        <FinishGuide
          title={challenge.title}
          brief={challenge.brief}
          total={total}
          onFinish={() => markFinished(challenge.id)}
          next={{ href: '#/store', label: 'Choose a new challenge' }}
          back={{ label: 'Change bunches', onClick: () => setIsArranging(false) }}
        />
      )}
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
          const inside = describeContents(contents);
          const picked = basket.filter((other) => other === id).length;
          return (
            <li key={id} className={picked > 0 ? 'picked' : undefined}>
              <button
                type="button"
                aria-label={`Add ${name} ${inside}${picked > 0 ? ` ${picked} picked` : ''}`}
                disabled={isFull}
                onClick={() => onChange([...basket, id])}
              >
                <BucketPicture bunchId={id} name={name} /> <span>{inside}</span> {picked > 0 && <strong className="picked-count">{picked} picked</strong>}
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
