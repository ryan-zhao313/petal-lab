import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { catalog } from '../../domain/catalog';
import { countExtras, countNeeds, hasRightStems, isStepDone, nextStop, startOf, tipForStep, type Lesson, type LessonStep } from '../../domain/lessons';
import { packs } from '../../domain/packs';
import type { Bouquet, ScoreReport, StemRole } from '../../domain/types';
import { Builder } from '../builder/Builder';
import { findStem } from '../builder/builderReducer';
import { ROLE_NAMES } from '../builder/StemTray';
import { PackOffer } from '../packs/PackOffer';
import { markFinished, useFinished, useUnlockedPacks } from '../savedIds';
import { Icon } from '../Icon';
import { PassedMark } from '../PassedMark';
import { loadDoneCount, saveDoneCount } from './savedSteps';

const rubric = catalog.rubrics[0]!;

export function LessonPage({ lesson }: { lesson: Lesson }) {
  const unlocked = useUnlockedPacks();
  const pack = packs.find(({ id }) => id === lesson.packId);
  const start = useMemo(() => startOf(lesson), [lesson]);

  if (pack && !unlocked.has(pack.id)) {
    return (
      <div className="page">
        <h1>{lesson.title}</h1>
        <p className="lead">
          This lesson is part of the {pack.title}. {pack.description}
        </p>
        <PackOffer pack={pack} />
      </div>
    );
  }
  return (
    <Builder
      key={lesson.id}
      slot={`lesson:${lesson.id}`}
      rubric={rubric}
      start={start}
      stemIds={lesson.stemIds}
      guideGivesTips
      renderGuide={(report, bouquet, restart) => <LessonGuide lesson={lesson} report={report} bouquet={bouquet} onRestart={restart} />}
    />
  );
}

/** Long enough that swinging a stem past the right height in one drag does not count. */
const SETTLE_MS = 500;

interface GuideProps {
  lesson: Lesson;
  report: ScoreReport;
  bouquet: Bouquet;
  onRestart: () => void;
}

function LessonGuide({ lesson, report, bouquet, onRestart }: GuideProps) {
  const { steps } = lesson;
  const finished = useFinished();
  // Counts the last step, reaching the pass score, too.
  const [doneCount, setDoneCount] = useState(() => loadDoneCount(lesson.id));
  const isPassed = doneCount > steps.length;
  const step = steps[doneCount];
  const isReady = !isPassed && (step ? isStepDone(step, bouquet, report) : report.total >= rubric.passScore);

  useEffect(() => saveDoneCount(lesson.id, doneCount), [lesson.id, doneCount]);
  useEffect(() => {
    if (!isReady) return;
    const timer = setTimeout(() => setDoneCount(doneCount + 1), SETTLE_MS);
    return () => clearTimeout(timer);
  }, [isReady, doneCount, bouquet]);
  useEffect(() => {
    if (isPassed) markFinished(lesson.id);
  }, [isPassed, lesson.id]);

  function restart() {
    setDoneCount(0);
    onRestart();
  }

  const hasAll = !step || hasRightStems(step, bouquet);
  const tip = isPassed || isReady || !hasAll ? null : step ? tipForStep(step, report) : report.topTip;
  const next = isPassed ? nextStop(finished, lesson.id) : undefined;
  const titles = [...steps.map(({ title }) => title), `Reach ${rubric.passScore} points`];
  return (
    <section className="guide">
      <h1>{lesson.title}</h1>
      <p>{lesson.goal}</p>
      {!isPassed && finished.has(lesson.id) && <PassedMark />}
      <ol className="steps">
        {titles.map((title, index) => {
          const isDone = index < doneCount;
          const isNow = index === doneCount;
          return (
            <li key={title} className={isDone ? 'done' : isNow ? 'now' : undefined} aria-current={isNow ? 'step' : undefined}>
              <span className="step-mark" aria-hidden="true">
                {isDone ? <Icon name="check" /> : index + 1}
              </span>
              <div>
                <strong>
                  {isDone && <span className="visually-hidden">Done: </span>}
                  {title}
                </strong>
                {isNow && (
                  <>
                    <p>{step ? step.text : `Your bouquet is at ${report.total}.`}</p>
                    {step && <StepNeeds step={step} bouquet={bouquet} />}
                    {tip && <p className="step-tip">{tip}</p>}
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      <p className="visually-hidden" role="status">
        {doneCount > 0 && !isPassed && `Step ${doneCount} done. Next: ${titles[doneCount]}.`}
      </p>
      {isPassed && (
        <div className="passed" role="status">
          <p>Lesson passed. Lovely work!</p>
          {next && (
            <a className="button primary" href={next.href}>
              Next: {next.title}
            </a>
          )}
          <a className="button" href="#/lessons">
            All lessons
          </a>
        </div>
      )}
      {(doneCount > 0 || bouquet.stems.length > 0) && (
        <button type="button" className="button restart" onClick={restart}>
          Start over
        </button>
      )}
      <StepBar>
        {isPassed ? (
          <>
            <strong>Lesson passed</strong>
            <a className="button primary" href={next?.href ?? '#/lessons'}>{next ? 'Next lesson' : 'All lessons'}</a>
          </>
        ) : (
          <>
            <strong>
              {doneCount + 1}. {titles[doneCount]}
            </strong>
            {tip ? <span>{tip}</span> : step && <StepNeeds step={step} bouquet={bouquet} />}
          </>
        )}
      </StepBar>
    </section>
  );
}

/** Phones only: the steps scroll away while the player picks stems, so the current one stays at the bottom. */
const StepBar = ({ children }: { children: ReactNode }) => <div className="step-bar">{children}</div>;

const nameOf = (id: string) => (id === 'any' ? 'Stems' : id in ROLE_NAMES ? ROLE_NAMES[id as StemRole] : findStem(id)?.name);

function StepNeeds({ step, bouquet }: { step: LessonStep; bouquet: Bouquet }) {
  const items = [
    // Only worth a line once there is something to take out.
    ...countExtras(step, bouquet).flatMap(({ id, extra }) => (extra > 0 ? [{ id, isMet: false, text: `${extra} to take out` }] : [])),
    ...countNeeds(step, bouquet).map(({ id, count, wanted }) => ({ id, isMet: count >= wanted, text: `${Math.min(count, wanted)} of ${wanted}` })),
  ];
  if (items.length === 0) return null;
  return (
    <ul className="step-needs">
      {items.map(({ id, isMet, text }) => (
        <li key={id} className={isMet ? 'met' : undefined}>
          {nameOf(id)} <span>{text}</span>
        </li>
      ))}
    </ul>
  );
}
