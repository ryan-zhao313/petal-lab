import { HAND_TIED_HANDLE } from '../../domain/scoreBouquet';
import { challenges, findBunch } from '../../domain/store';
import { BouquetDrawing } from '../drawing/BouquetDrawing';
import { Icon } from '../Icon';
import { useFinished } from '../savedIds';

export function ChallengeList() {
  const finished = useFinished();
  return (
    <div className="page">
      <h1>Challenges</h1>
      <p className="lead">Someone needs flowers. Choose a few bunches from the buckets and make them into one good bouquet.</p>
      <ul className="picture-rows">
        {challenges.map(({ id, title, brief, maxBunches, bunchIds }, i) => (
          <li key={id}>
            <a href={`#/store/${id}`}>
              <BunchPicture bunchId={bunchIds[i % bunchIds.length]!} />
              <span>
                <strong>{title}</strong>
                <span>{brief}</span>
                <span className="row-note">
                  {finished.has(id) ? (
                    <span className="passed-mark">
                      <Icon name="check" /> Passed
                    </span>
                  ) : maxBunches === 1 ? (
                    'Pick 1 bunch'
                  ) : (
                    `Pick up to ${maxBunches} bunches`
                  )}
                </span>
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
