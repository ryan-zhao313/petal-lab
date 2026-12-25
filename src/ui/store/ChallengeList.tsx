import { useState } from 'react';
import { HAND_TIED_HANDLE } from '../../domain/scoreBouquet';
import { challengePicture, surprisePicture } from '../../domain/pictures';
import { challenges, findBunch } from '../../domain/store';
import { newSurpriseId } from '../../domain/surprise';
import { BouquetDrawing } from '../drawing/BouquetDrawing';
import { PassedMark } from '../PassedMark';
import { PageHead } from '../PageHead';
import { useFinished, useSurprisesMade } from '../savedIds';

export function ChallengeList() {
  const finished = useFinished();
  const madeCount = useSurprisesMade().size;
  const [surpriseHref] = useState(() => `#/store/${newSurpriseId()}`);
  return (
    <div className="page">
      <PageHead title="Challenges">
        <p className="lead">Someone needs flowers. Pick a few bunches and make one good bouquet.</p>
      </PageHead>
      <ul className="orders">
        <li>
          <a href={surpriseHref}>
            <BouquetDrawing bouquet={surprisePicture} className="bunch-picture" />
            <span>
              <strong>Surprise bunch</strong>
              A random vase, three bunches and one extra rule.
              <span className="row-note">{madeCount > 0 ? `${madeCount} made so far` : 'Different every time'}</span>
            </span>
          </a>
        </li>
        {challenges.map(({ id, title, brief, maxBunches }) => (
          <li key={id}>
            <a href={`#/store/${id}`}>
              <BouquetDrawing bouquet={challengePicture(id)} className="bunch-picture" />
              <span>
                <strong>{title}</strong>
                {brief}
                {finished.has(id) ? <PassedMark /> : <span className="row-note">{maxBunches === 1 ? '1 bunch' : `Up to ${maxBunches} bunches`}</span>}
              </span>
            </a>
          </li>
        ))}
      </ul>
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
  <span className="wall">
    <BunchPicture bunchId={bunchId} />
    <span className="bucket">
      <strong>{name}</strong>
    </span>
  </span>
);
