import { useEffect, useState } from 'react';
import { ruleState, type RuleState } from '../../domain/rules';
import { mainLean, packStems } from '../../domain/scoreSpiral';
import type { Bouquet, PartReport, ScoreReport } from '../../domain/types';
import { Icon } from '../Icon';
import { findStem, findVase } from './builderReducer';
import { useRewordedTip } from './useRewordedTip';

const ANNOUNCE_DELAY_MS = 900;

type Part = PartReport['part'];

export const PART_NAMES: Record<Part, string> = {
  proportion: 'Height',
  balance: 'Mix',
  color: 'Color',
  silhouette: 'Shape',
  spiral: 'Spiral',
  length: 'Length',
  angle: 'Lean',
  rim: 'Rim',
  pins: 'Pins',
};

/** Why each rule exists, in one or two sentences. */
const WHY: Record<Part, string> = {
  proportion: 'Flowers look settled at about one and a half times the height of the vase. Much taller and they look ready to tip.',
  balance: 'Every stem has a job. Stars catch the eye, support repeats their color, filler softens the gaps and leaves give an edge.',
  color: 'Colors that sit together on the wheel feel calm, and opposites feel lively. White and green go with everything.',
  silhouette: 'Squint at it. The outline should be even, with no holes, and the flowers should stand at different heights.',
  spiral: 'When every stem leans the same way, the bunch stands by itself and no stem gets crushed at the tie.',
  length: 'The bowl sets the lengths. Its width plus its depth gives the longest stem, and each stem after that is a share of the one before.',
  angle: 'Three stems, three directions. In a real bowl they lean toward you as well as sideways.',
  rim: 'Stems that clear the rim look as if they grow straight out of the water.',
  pins: 'Short helper stems cover the metal. They go in last and stay shorter than the main three.',
};

const STATES: Record<RuleState, { word: string; icon: 'check' | 'nudge' | 'clash' }> = {
  pass: { word: 'Good', icon: 'check' },
  nudge: { word: 'Nearly', icon: 'nudge' },
  clash: { word: 'Needs work', icon: 'clash' },
};

function verdict({ total, parts }: ScoreReport, passScore: number, isIkebana: boolean): string {
  if (parts.length === 0) return 'Ready when you are';
  if (total >= 90) return 'Beautiful work';
  if (total >= passScore) return isIkebana ? 'Good bowl' : 'Good bouquet';
  return total >= 45 ? 'Getting there' : 'A lovely start';
}

interface Props {
  bouquet: Bouquet;
  report: ScoreReport;
  passScore: number;
  /** Called with the rule under the pointer or in focus, and with null when it leaves. */
  onPoint: (part: Part | null) => void;
}

export function ScorePanel({ bouquet, report, passScore, onPoint }: Props) {
  const { total, parts, topTip } = report;
  const isIkebana = Boolean(findVase(bouquet.vaseId)?.pins);
  const [openPart, setOpenPart] = useState<Part | null>(null);
  const shownTip = useRewordedTip(report);
  const summary = `Score ${total} out of 100. ${topTip ?? 'Nothing to fix.'}`;

  return (
    <section className="score" aria-label="Coach">
      <p className="score-total">
        <strong>{total}</strong> <span>{verdict(report, passScore, isIkebana)}</span>
      </p>
      <p className="score-tip">{parts.length === 0 ? (isIkebana ? 'Start with one long branch. The rest will follow it.' : 'Start with one big flower you love. The rest will follow it.') : (shownTip ?? 'Nothing to fix. Send it to someone!')}</p>
      <ul className="rules">
        {parts.map(({ part, score, tip }) => {
          const state = ruleState(score);
          const isOpen = part === openPart;
          return (
            <li key={part} className={state}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenPart(isOpen ? null : part)}
                onPointerEnter={() => onPoint(part)}
                onPointerLeave={() => onPoint(null)}
                onFocus={() => onPoint(part)}
                onBlur={() => onPoint(null)}
              >
                <span>{PART_NAMES[part]}</span>
                <span className="meter" aria-hidden="true">
                  <span style={{ transform: `scaleX(${score})` }} />
                </span>
                <span className="rule-state">
                  <Icon name={STATES[state].icon} />
                  {STATES[state].word}
                </span>
              </button>
              {isOpen && (
                <div className="rule-why">
                  {tip && tip !== topTip && <p>{tip}</p>}
                  <p>
                    {WHY[part]} <a href={isIkebana ? '#/basics/ikebana' : '#/basics/ideas'}>See pictures</a>
                  </p>
                  {part === 'spiral' && <TieCrossSection bouquet={bouquet} />}
                </div>
              )}
            </li>
          );
        })}
      </ul>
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
