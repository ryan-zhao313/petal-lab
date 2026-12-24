import { useEffect, useState, type ReactNode } from 'react';
import { catalog } from '../../domain/catalog';
import { countNeeds, isStepDone, nextLesson, tipForStep, type Lesson } from '../../domain/lessons';
import { packs } from '../../domain/packs';
import type { Bouquet, ScoreReport, StemRole } from '../../domain/types';
import { Builder } from '../builder/Builder';
import { findStem } from '../builder/builderReducer';
import { ROLE_NAMES } from '../builder/StemTray';
import { PackOffer } from '../packs/PackOffer';
import { markFinished, useFinished, useUnlockedPacks } from '../savedIds';
import { Icon } from '../Icon';
import { PassedMark } from './LessonList';
import { loadDoneCount, saveDoneCount } from './savedSteps';

const rubric = catalog.rubrics[0]!;

export function LessonPage({ lesson }: { lesson: Lesson }) {
  const unlocked = useUnlockedPacks();
  const pack = packs.find(({ id }) => id === lesson.packId);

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
      start={{ vaseId: lesson.vaseId, stems: [] }}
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

  const hasAll = !step || countNeeds(step, bouquet).every(({ count, wanted }) => count >= wanted);
  const tip = isPassed || isReady || !hasAll ? null : step ? tipForStep(step, report) : report.topTip;
  const next = isPassed ? nextLesson(lesson.id, finished) : undefined;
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
                    {step && <StepNeeds needs={countNeeds(step, bouquet)} />}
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
            <a className="button primary" href={`#/lessons/${next.id}`}>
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
            <a className="button primary" href={next ? `#/lessons/${next.id}` : '#/lessons'}>{next ? 'Next lesson' : 'All lessons'}</a>
          </>
        ) : (
          <>
            <strong>
              {doneCount + 1}. {titles[doneCount]}
            </strong>
            {tip ? <span>{tip}</span> : step && <StepNeeds needs={countNeeds(step, bouquet)} />}
          </>
        )}
      </StepBar>
    </section>
  );
}

/** Phones only: the steps scroll away while the player picks stems, so the current one stays at the bottom. */
const StepBar = ({ children }: { children: ReactNode }) => <div className="step-bar">{children}</div>;

function StepNeeds({ needs }: { needs: ReturnType<typeof countNeeds> }) {
  if (needs.length === 0) return null;
  return (
    <ul className="step-needs">
      {needs.map(({ id, count, wanted }) => (
        <li key={id} className={count >= wanted ? 'met' : undefined}>
          {id in ROLE_NAMES ? ROLE_NAMES[id as StemRole] : findStem(id)?.name}{' '}
          <span>
            {Math.min(count, wanted)} of {wanted}
          </span>
        </li>
      ))}
    </ul>
  );
}
