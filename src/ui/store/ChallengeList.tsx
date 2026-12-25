import { useState, type CSSProperties } from 'react';
import { HAND_TIED_HANDLE } from '../../domain/scoreBouquet';
import { challengePicture, surprisePicture } from '../../domain/pictures';
import { challenges, findBunch } from '../../domain/store';
import { newSurpriseId } from '../../domain/surprise';
import { BouquetDrawing } from '../drawing/BouquetDrawing';
import { HeadPicture } from '../drawing/HeadPicture';
import { Bow } from '../drawing/Wrapping';
import { Icon } from '../Icon';
import { PassedMark } from '../PassedMark';
import { PageHead } from '../PageHead';
import { useFinished, useSurprisesMade } from '../savedIds';

/** The flower that stands for each challenge on the wreath, so neighbors differ in color. */
const WREATH_FLOWERS = [
  'rose',
  'sunflower',
  'hydrangea',
  'gerbera',
  'tulip',
  'lily',
  'dahlia',
  'anemone',
  'ranunculus',
  'garden-rose',
  'amaryllis',
  'zinnia',
  'peony',
];

/** The bow sits at the bottom, and the flowers share the rest of the ring. */
function onRing(place: number, count: number): CSSProperties {
  const turn = ((place + 1) * 2 * Math.PI) / (count + 1) + Math.PI;
  return { '--x': `${50 + Math.sin(turn) * 41}%`, '--y': `${50 - Math.cos(turn) * 41}%`, '--order': place } as CSSProperties;
}

const LEAVES = Array.from({ length: 42 }, (_, i) => i);

export function ChallengeList() {
  const finished = useFinished();
  const madeCount = useSurprisesMade().size;
  const [surpriseHref] = useState(() => `#/store/${newSurpriseId()}`);
  const [chosenId, setChosenId] = useState<string | null>(() => (challenges.find(({ id }) => !finished.has(id)) ?? challenges[0]!).id);
  const chosen = challenges.find(({ id }) => id === chosenId);
  const passedCount = challenges.filter(({ id }) => finished.has(id)).length;
  return (
    <div className="page challenge-list">
      <PageHead title="Challenges">
        <p className="lead">Someone needs flowers. Pick a bloom on the wreath, then make one good bouquet from a few bunches.</p>
        {passedCount > 0 && (
          <p>
            {passedCount} of {challenges.length} passed
          </p>
        )}
      </PageHead>
      <div className="wreath">
        <svg className="wreath-leaves" viewBox="-50 -50 100 100" aria-hidden="true">
          <circle r={41} />
          {LEAVES.map((i) => (
            <path
              key={i}
              className={`leaf-${i % 3}`}
              transform={`rotate(${(i * 360) / LEAVES.length}) translate(0 -41) rotate(${i % 2 ? 28 : -28 + 180})`}
              d="M0 0C2.6 -2.6 8 -3 11.6 -0.8C8.6 2.6 3 3 0 0Z"
            />
          ))}
        </svg>
        <ul>
          {challenges.map(({ id, title }, i) => (
            <li key={id} style={onRing(i, challenges.length)}>
              <button type="button" aria-label={finished.has(id) ? `${title}, passed` : title} aria-pressed={id === chosenId} onClick={() => setChosenId(id)}>
                <HeadPicture id={WREATH_FLOWERS[i % WREATH_FLOWERS.length]!} />
                {finished.has(id) && <Icon name="check" />}
              </button>
            </li>
          ))}
          <li className="wreath-bow" style={onRing(-1, challenges.length)}>
            <button type="button" aria-label="Surprise bunch" aria-pressed={!chosen} onClick={() => setChosenId(null)}>
              <svg viewBox="-9 -6 18 18" aria-hidden="true">
                <Bow hex="#b23a63" isTwine={false} />
              </svg>
            </button>
          </li>
        </ul>
        <div key={chosenId} className="wreath-middle" aria-live="polite">
          <BouquetDrawing bouquet={chosen ? challengePicture(chosen.id) : surprisePicture} className="bunch-picture" />
          <h2>{chosen ? chosen.title : 'Surprise bunch'}</h2>
        </div>
        <div className="wreath-more">
          <p>{chosen ? chosen.brief : 'A vase, three bunches and one rule. Never the same twice.'}</p>
          {chosen ? finished.has(chosen.id) && <PassedMark /> : madeCount > 0 && <p>{madeCount} made</p>}
          <a className="button primary" href={chosen ? `#/store/${chosen.id}` : surpriseHref}>
            {chosen ? 'Pick the bunches' : 'Deal me one'}
          </a>
        </div>
      </div>
    </div>
  );
}

const FAN_DEGREES = 56;

/** A bunch as it comes: tied, with the stems fanned out evenly and the kinds mixed. */
export function BunchPicture({ bunchId }: { bunchId: string }) {
  const { contents } = findBunch(bunchId)!;
  const stemIds = contents
    .flatMap(({ stemId, count }) => Array.from({ length: count }, (_, i) => ({ stemId, place: (i + 0.5) / count })))
    .toSorted((a, b) => a.place - b.place);
  const stems = stemIds.map(({ stemId }, i) => {
    const tiltDeg = stemIds.length === 1 ? 0 : (i / (stemIds.length - 1) - 0.5) * FAN_DEGREES;
    const topCm = (i % 2 ? 19 : 25) - Math.abs(tiltDeg) / 8;
    return { stemId, tiltDeg, rimX: 0, cutLengthCm: topCm + HAND_TIED_HANDLE.heightCm / Math.cos((tiltDeg * Math.PI) / 180), lean: 'cw' as const };
  });
  return <BouquetDrawing bouquet={{ vaseId: null, stems }} className="bunch-picture" />;
}

/** The bunch in a florist's bucket with its name on the front. */
export const BucketPicture = ({ bunchId, name }: { bunchId: string; name: string }) => (
  <span className="in-bucket">
    <BunchPicture bunchId={bunchId} />
    <span className="bucket">
      <strong>{name}</strong>
    </span>
  </span>
);
