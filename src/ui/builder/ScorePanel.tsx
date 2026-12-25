import { useEffect, useState } from 'react';
import { ruleState, type RuleState } from '../../domain/rules';
import { catalog } from '../../domain/catalog';
import { isJustStarted } from '../../domain/scoreBouquet';
import { mainLean, packStems } from '../../domain/scoreSpiral';
import type { Bouquet, PartReport, ScoreReport } from '../../domain/types';
import { ScorePlant } from '../drawing/ScorePlant';
import { Icon } from '../Icon';
import { findStem, findVase } from './builderReducer';
import { useRewordedTip } from './useRewordedTip';

const ANNOUNCE_DELAY_MS = 900;

type Part = PartReport['part'];

export const PART_NAMES: Record<Part, string> = {
  proportion: 'Height',
  balance: 'Variety',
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
  proportion: 'Flowers look settled when they rise about one and a half vase heights above the rim. Much taller and they look ready to tip.',
  balance: 'Big flowers lead, medium ones repeat their color, small ones fill gaps and leaves go around the edge.',
  color: 'Colors that sit together on the wheel feel calm, and opposites feel lively. White and green go with everything.',
  silhouette: 'Squint at it. The outline should be even, with no holes, and the flowers should stand at different heights.',
  spiral: 'When every stem leans the same way, the bunch stands by itself and no stem gets crushed at the tie.',
  length: 'The bowl sets the lengths. Its width plus its depth gives the longest stem, and each stem after that is a share of the one before.',
  angle: 'Three stems, three directions. In a real bowl they lean toward you as well as sideways.',
  rim: 'Stems that clear the rim look as if they grow straight out of the water.',
  pins: 'Short helper stems cover the metal. They go in last and stay shorter than the main three.',
};

const STATES: Record<RuleState | 'todo', { word: string; icon: 'check' | 'nudge' | 'clash' | 'todo' }> = {
  todo: { word: 'Not yet', icon: 'todo' },
  pass: { word: 'Good', icon: 'check' },
  nudge: { word: 'Nearly', icon: 'nudge' },
  clash: { word: 'Needs work', icon: 'clash' },
};

function verdict({ total, parts }: ScoreReport, passScore: number, isIkebana: boolean, isEarly: boolean): string {
  if (parts.length === 0) return 'No stems yet';
  if (isEarly) return 'Just started';
  if (total >= 90) return 'Very good';
  if (total >= passScore) return isIkebana ? 'Good bowl' : 'Good bouquet';
  return 'Getting there';
}

/** These two can only be judged once there are a few stems in. */
const NEEDS_MORE_STEMS: readonly Part[] = ['balance', 'silhouette'];

interface Props {
  bouquet: Bouquet;
  report: ScoreReport;
  passScore: number;
  hasTip: boolean;
  /** Called with the rule under the pointer or in focus, and with null when it leaves. */
  onPoint: (part: Part | null) => void;
}

export function ScorePanel({ bouquet, report, passScore, hasTip, onPoint }: Props) {
  const { total, parts, topTip } = report;
  const isIkebana = Boolean(findVase(bouquet.vaseId)?.pins);
  const [openPart, setOpenPart] = useState<Part | null>(null);
  const opened = parts.find(({ part }) => part === openPart);
  const shownTip = useRewordedTip(report);
  const isEarly = !isIkebana && isJustStarted(bouquet, catalog);
  const stateOf = ({ part, score }: PartReport) => {
    const state = ruleState(score);
    return isEarly && state !== 'pass' && NEEDS_MORE_STEMS.includes(part) ? 'todo' : state;
  };
  // A fault named beside four rows that all say Good would contradict them.
  const isAllGood = total >= passScore && parts.every((part) => stateOf(part) === 'pass');
  const coachTip = (!isAllGood && shownTip) || 'Nothing to fix.';
  const summary = `Score ${total} out of 100. ${parts.length === 0 ? topTip : coachTip}`;

  return (
    <section className="score" aria-label="Coach">
      <div className="score-total">
        <ScorePlant total={total} />
        <p>
          {verdict(report, passScore, isIkebana, isEarly)}
          <span className="score-note">out of 100</span>
        </p>
      </div>
      {hasTip && <p className="score-tip">{parts.length === 0 ? (isIkebana ? 'Start with the longest branch.' : 'Start with one big flower.') : coachTip}</p>}
      <ul className="rules">
        {parts.map((report) => {
          const { part } = report;
          const state = stateOf(report);
          return (
            <li key={part} className={state}>
              <button
                type="button"
                aria-expanded={part === openPart}
                onClick={() => setOpenPart(part === openPart ? null : part)}
                onPointerEnter={() => onPoint(part)}
                onPointerLeave={() => onPoint(null)}
                onFocus={() => onPoint(part)}
                onBlur={() => onPoint(null)}
              >
                {PART_NAMES[part]}
                <span className="visually-hidden">: {STATES[state].word}</span>
                <span className="rule-state" aria-hidden="true">
                  {STATES[state].word}
                  <Icon name={STATES[state].icon} />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {opened && (
        <div className="rule-why">
          <h2>
            {PART_NAMES[opened.part]}: {STATES[stateOf(opened)].word.toLowerCase()}
          </h2>
          {opened.tip && opened.tip !== topTip && <p>{opened.tip}</p>}
          <p>{WHY[opened.part]}</p>
          <a className="button" href={isIkebana ? '#/basics/ikebana' : '#/basics/ideas'}>
            See pictures
          </a>
          {opened.part === 'spiral' && <TieCrossSection bouquet={bouquet} />}
        </div>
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
      <figcaption>
        Stems at the tie, {(diameterMm / 10).toFixed(1)} cm across
        <span className="visually-hidden">
          , {stems.filter(({ lean }) => lean !== main).length} of {stems.length} crossed
        </span>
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
