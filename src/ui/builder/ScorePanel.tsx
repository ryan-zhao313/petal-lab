import { useEffect, useState } from 'react';
import { mainLean, packStems } from '../../domain/scoreSpiral';
import type { Bouquet, ScorePart, ScoreReport } from '../../domain/types';
import { findStem } from './builderReducer';
import { useRewordedTip } from './useRewordedTip';

const ANNOUNCE_DELAY_MS = 900;

export const PART_NAMES: Record<ScorePart, string> = {
  proportion: 'Proportion',
  balance: 'Balance',
  color: 'Color',
  silhouette: 'Shape',
  spiral: 'Spiral',
};

function verdict({ total, parts }: ScoreReport, passScore: number): string {
  if (parts.length === 0) return 'Ready when you are';
  if (total >= 90) return 'Beautiful work';
  if (total >= passScore) return 'Good bouquet';
  return total >= 45 ? 'Getting there' : 'Just starting';
}

interface Props {
  bouquet: Bouquet;
  report: ScoreReport;
  passScore: number;
}

export function ScorePanel({ bouquet, report, passScore }: Props) {
  const { total, parts, topTip } = report;
  const shownTip = useRewordedTip(report);
  const summary = `Score ${total} out of 100. ${topTip ?? 'Nothing to fix.'}`;

  return (
    <section className="score" aria-label="Score">
      <p className="score-total">
        <strong>{total}</strong> <span>out of 100</span>
      </p>
      <p className="score-verdict">{verdict(report, passScore)}</p>
      <p className="score-tip">{shownTip ?? 'Nothing to fix. Send it to someone!'}</p>
      <ul className="score-parts">
        {parts.map(({ part, score, tip }) => (
          <li key={part}>
            <div className="score-part-head">
              <span>{PART_NAMES[part]}</span>
              <span>{Math.round(score * 100)}</span>
            </div>
            <div className="score-bar">
              <div style={{ transform: `scaleX(${score})` }} />
            </div>
            {tip && tip !== topTip && <p>{tip}</p>}
            {part === 'spiral' && <TieCrossSection bouquet={bouquet} />}
          </li>
        ))}
      </ul>
      {parts.length > 0 && (
        <a className="score-why" href="#/basics">
          What do these mean?
        </a>
      )}
      <DelayedAnnouncement text={summary} />
    </section>
  );
}

export function TieCrossSection({ bouquet }: { bouquet: Bouquet }) {
  const stems = bouquet.stems.map(({ stemId, lean = 'cw' }) => ({
    lean,
    diameterMm: findStem(stemId)?.stemDiameterMm ?? 4,
  }));
  const { discs, diameterMm } = packStems(stems);
  const size = Math.max(30, diameterMm + 4);
  const main = mainLean(stems.map(({ lean }) => lean));
  return (
    <figure className="tie">
      <svg viewBox={`${-size / 2} ${-size / 2} ${size} ${size}`} aria-hidden="true">
        {discs.map(({ x, y, radius }, i) => (
          <circle key={i} cx={x} cy={y} r={radius - 0.2} className={stems[i]!.lean === main ? undefined : 'crossed'} />
        ))}
      </svg>
      <figcaption>Stems at the tie, {(diameterMm / 10).toFixed(1)} cm across
        <span className="visually-hidden">, {stems.filter(({ lean }) => lean !== main).length} of {stems.length} crossed</span>
      </figcaption>
    </figure>
  );
}

/** Waits for the player to pause, so a screen reader isn't flooded during a drag. */
function DelayedAnnouncement({ text }: { text: string }) {
  const [announced, setAnnounced] = useState('');
  useEffect(() => {
    const timer = setTimeout(() => setAnnounced(text), ANNOUNCE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [text]);
  return (
    <p className="visually-hidden" role="status">
      {announced}
    </p>
  );
}
