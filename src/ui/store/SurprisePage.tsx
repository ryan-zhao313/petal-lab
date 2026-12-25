import { useMemo, useState } from 'react';
import { catalog } from '../../domain/catalog';
import { findBunch, stockFrom } from '../../domain/store';
import { newSurpriseId, twistProblem, twistText, type Surprise } from '../../domain/surprise';
import { Builder } from '../builder/Builder';
import { findVase } from '../builder/builderReducer';
import { VasePortrait } from '../drawing/FinishPortraits';
import { useStepStart } from '../focusHeading';
import { PageHead } from '../PageHead';
import { addSurpriseMade } from '../savedIds';
import { isTrueOrFalse, useVisitState } from '../visit';
import { BucketPicture } from './ChallengeList';
import { describeContents } from './describeContents';
import { FinishGuide } from './FinishGuide';

export function SurprisePage({ surprise }: { surprise: Surprise }) {
  const { id, vaseId, bunchIds, twist } = surprise;
  const [isArranging, setIsArranging] = useVisitState('is-arranging', () => false, isTrueOrFalse);
  useStepStart(isArranging);
  const [nextHref] = useState(() => `#/store/${newSurpriseId()}`);
  const stock = useMemo(() => stockFrom(bunchIds), [bunchIds]);
  const vase = findVase(vaseId)!;
  const { title, text } = twistText(twist);

  if (!isArranging) {
    return (
      <div className="page">
        <PageHead title="Surprise bunch">
          <p className="lead">Your vase, three bunches and one rule.</p>
        </PageHead>
        <ul className="surprise">
          <li>
            <span className="in-bucket">
              <VasePortrait vase={vase} />
            </span>
            <span>{vase.name}</span>
          </li>
          {bunchIds.map((bunchId) => {
            const { name, contents } = findBunch(bunchId)!;
            return (
              <li key={bunchId}>
                <BucketPicture bunchId={bunchId} name={name} />
                <span>{describeContents(contents)}</span>
              </li>
            );
          })}
        </ul>
        <section className="surprise-foot">
          <h2>{title}</h2>
          {text && <p>{text}</p>}
          <div className="surprise-actions">
            <button type="button" className="button primary" onClick={() => setIsArranging(true)}>
              Start arranging
            </button>
            <a className="button" href={nextHref}>
              Deal another
            </a>
          </div>
        </section>
      </div>
    );
  }
  return (
    <Builder
      slot={`store:${id}`}
      rubric={catalog.rubrics[0]!}
      start={{ vaseId, stems: [] }}
      stock={stock}
      renderGuide={({ total }, { stems }) => {
        const problem = twistProblem(
          twist,
          bunchIds,
          stems.map(({ stemId }) => stemId),
        );
        return (
          <FinishGuide
            title="Surprise bunch"
            brief={`Three bunches and a ${vase.name.toLowerCase()}.`}
            total={total}
            problem={problem}
            onFinish={() => addSurpriseMade(id)}
            next={{ href: nextHref, label: 'Deal another' }}
            back={{ label: 'See the set again', onClick: () => setIsArranging(false) }}
          >
            <div className="twist">
              <strong>{title}</strong>
              <p role="status">{stems.length === 0 ? text : (problem ?? 'You have it.')}</p>
            </div>
          </FinishGuide>
        );
      }}
    />
  );
}
