import { useState, type CSSProperties } from 'react';
import { HAND_TIED_HANDLE } from '../../domain/scoreBouquet';
import { challengePicture, surprisePicture } from '../../domain/pictures';
import { challenges, findBunch } from '../../domain/store';
import { newSurpriseId } from '../../domain/surprise';
import { BouquetDrawing } from '../drawing/BouquetDrawing';
import { Petal } from '../drawing/Petal';
import { PassedMark } from '../PassedMark';
import { PageHead } from '../PageHead';
import { useFinished, useSurprisesMade } from '../savedIds';

const PETALS = 7;
const flowers = [challenges.slice(0, PETALS), challenges.slice(PETALS)];

/** Where the picture sits on its petal, in percent of the flower. */
function onPetal(place: number, count: number): CSSProperties {
  const turn = (place * 360) / count;
  const [x, y] = [Math.sin((turn * Math.PI) / 180), -Math.cos((turn * Math.PI) / 180)];
  return { '--turn': `${turn}deg`, '--x': `${50 + x * 33}%`, '--y': `${50 + y * 33}%` } as CSSProperties;
}

export function ChallengeList() {
  const finished = useFinished();
  const madeCount = useSurprisesMade().size;
  const [surpriseHref] = useState(() => `#/store/${newSurpriseId()}`);
  return (
    <div className="page challenge-list">
      <PageHead title="Challenges">
        <p className="lead">Someone needs flowers. Pick a petal, then a few bunches, and make one good bouquet.</p>
      </PageHead>
      {flowers.map((petals, i) => (
        <div key={petals[0]!.id} className={i === 0 ? 'big-flower rose' : 'big-flower bluebell'}>
          {i === 0 ? (
            <a className="flower-heart" href={surpriseHref}>
              <BouquetDrawing bouquet={surprisePicture} className="bunch-picture" />
              <strong>Surprise bunch</strong>
              {madeCount > 0 ? `${madeCount} made` : 'Always new'}
            </a>
          ) : (
            <p className="flower-heart">
              <strong>
                {challenges.filter(({ id }) => finished.has(id)).length} of {challenges.length}
              </strong>
              passed
            </p>
          )}
          <ul>
            {petals.map(({ id, title, maxBunches }, place) => (
              <li key={id} style={onPetal(place, petals.length)}>
                <a href={`#/store/${id}`}>
                  <Petal index={place} kind="slim" />
                  <span className="petal-text">
                    <BouquetDrawing bouquet={challengePicture(id)} className="bunch-picture" />
                    <strong>{title}</strong>
                    {finished.has(id) ? <PassedMark /> : maxBunches === 1 ? '1 bunch' : `Up to ${maxBunches} bunches`}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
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
