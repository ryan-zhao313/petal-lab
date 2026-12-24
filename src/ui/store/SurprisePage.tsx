import { useEffect, useMemo, useState } from 'react';
import { catalog } from '../../domain/catalog';
import { findBunch, stockFrom } from '../../domain/store';
import { newSurpriseId, twistProblem, twistText, type Surprise } from '../../domain/surprise';
import { Builder } from '../builder/Builder';
import { findVase } from '../builder/builderReducer';
import { VasePortrait } from '../drawing/FinishPortraits';
import { PageHead } from '../PageHead';
import { addSurpriseMade } from '../savedIds';
import { BunchPicture } from './ChallengeList';
import { describeContents } from './describeContents';
import { FinishGuide } from './FinishGuide';

export function SurprisePage({ surprise }: { surprise: Surprise }) {
  const { id, vaseId, bunchIds, twist } = surprise;
  const [isArranging, setIsArranging] = useState(false);
  // Both steps share one address, so the page is not scrolled up for us.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [isArranging]);
  const [nextHref] = useState(() => `#/store/${newSurpriseId()}`);
  const stock = useMemo(() => stockFrom(bunchIds), [bunchIds]);
  const vase = findVase(vaseId)!;
  const { title, text } = twistText(twist);

  if (!isArranging) {
    return (
      <div className="page">
        <PageHead title="Surprise bunch">
          <p className="lead">Here is what you have today. Make it lovely.</p>
        </PageHead>
        <ul className="surprise">
          <li>
            <VasePortrait vase={vase} />
            <strong>{vase.name}</strong>
            <span>Your vase</span>
          </li>
          {bunchIds.map((bunchId) => {
            const { name, contents } = findBunch(bunchId)!;
            return (
              <li key={bunchId}>
                <BunchPicture bunchId={bunchId} />
                <strong>{name}</strong>
                <span>{describeContents(contents)}</span>
              </li>
            );
          })}
        </ul>
        <section className="twist">
          <h2>{title}</h2>
          <p>{text}</p>
        </section>
        <div className="surprise-actions">
          <button type="button" className="button primary" onClick={() => setIsArranging(true)}>
            Start arranging
          </button>
          <a className="button" href={nextHref}>
            Deal another
          </a>
        </div>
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
        const problem = twistProblem(twist, bunchIds, stems.map(({ stemId }) => stemId));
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
