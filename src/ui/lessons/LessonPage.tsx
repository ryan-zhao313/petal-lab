import { useEffect } from 'react';
import { catalog } from '../../domain/catalog';
import { isLessonPassed, isStepDone, type Lesson } from '../../domain/lessons';
import { packs } from '../../domain/packs';
import type { ScoreReport } from '../../domain/types';
import { Builder } from '../builder/Builder';
import { PackOffer } from '../packs/PackOffer';
import { markFinished, useUnlockedPacks } from '../savedIds';
import { Icon } from '../Icon';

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
      canChangeVase={false}
      renderGuide={(report) => <LessonGuide lesson={lesson} report={report} />}
    />
  );
}

function LessonGuide({ lesson, report }: { lesson: Lesson; report: ScoreReport }) {
  const isPassed = isLessonPassed(lesson, report, rubric.passScore);
  useEffect(() => {
    if (isPassed) markFinished(lesson.id);
  }, [isPassed, lesson.id]);

  return (
    <section className="guide">
      <h1>{lesson.title}</h1>
      <p>{lesson.goal}</p>
      <ol className="steps">
        {lesson.steps.map((step) => {
          const isDone = isStepDone(step, report);
          return (
            <li key={step.text} className={isDone ? 'done' : undefined}>
              <span className="step-mark">{isDone && <Icon name="check" />}</span>
              <p>
                {isDone && <span className="visually-hidden">Done: </span>}
                {step.text}
              </p>
            </li>
          );
        })}
      </ol>
      {isPassed ? (
        <p className="passed" role="status">
          Lesson passed. <a href="#/lessons">Pick another</a>
        </p>
      ) : (
        <p className="guide-note">Finish every step and score {rubric.passScore} to pass.</p>
      )}
    </section>
  );
}
