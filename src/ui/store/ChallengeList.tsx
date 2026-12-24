import { useState } from 'react';
import { HAND_TIED_HANDLE } from '../../domain/scoreBouquet';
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
      <PageHead title="Challenges" stemIds={['sunflower', 'peony', 'thistle']}>
        <p className="lead">Someone needs flowers. Pick a few bunches and make one good bouquet.</p>
      </PageHead>
      <div className="feature-cards single">
        <a className="feature-card water" href={surpriseHref}>
          <span className="tile-picture">
            <BunchPicture bunchId="garden-mix" />
            <BunchPicture bunchId="irises" />
          </span>
          <span>
            <strong>Surprise bunch</strong>
            <span>A random vase, three random bunches and one small twist. Different every time.</span>
            {madeCount > 0 && <span className="row-note">{madeCount} made so far</span>}
          </span>
        </a>
      </div>
      <ul className="tiles">
        {challenges.map(({ id, title, brief, maxBunches, bunchIds }) => (
          <li key={id}>
            <a href={`#/store/${id}`}>
              <span className="tile-picture">
                <BunchPicture bunchId={bunchIds[0]!} />
              </span>
              <strong>{title}</strong>
              <span>{brief}</span>
              {finished.has(id) ? <PassedMark /> : <span className="row-note">{maxBunches === 1 ? '1 bunch' : `Up to ${maxBunches} bunches`}</span>}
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
