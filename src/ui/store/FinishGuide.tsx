import { useState, type ReactNode } from 'react';
import { catalog } from '../../domain/catalog';

const { passScore } = catalog.rubrics[0]!;

interface Props {
  title: string;
  brief: string;
  total: number;
  /** What else has to be fixed before the player may finish. */
  problem?: string | null;
  onFinish: () => void;
  next: { href: string; label: string };
  back: { label: string; onClick: () => void };
  children?: ReactNode;
}

/** The end of a challenge is always the player's own choice, from the pass score on. */
export function FinishGuide({ title, brief, total, problem = null, onFinish, next, back, children }: Props) {
  /** The score at the finish. Undo still works after it, and must not change what was scored. */
  const [finishedAt, setFinishedAt] = useState<number | null>(null);
  const isGoodEnough = total >= passScore;

  function finish() {
    onFinish();
    setFinishedAt(total);
  }

  return (
    <section className="guide">
      <h1>{title}</h1>
      <p>{brief}</p>
      {children}
      <div className="guide-actions">
        {finishedAt !== null ? (
          <>
            <p className="passed" role="status">
              Done, with {finishedAt} points.
            </p>
            <a className="button primary" href={next.href}>
              {next.label}
            </a>
            <button type="button" className="button" onClick={() => setFinishedAt(null)}>
              Keep arranging
            </button>
          </>
        ) : (
          <>
            <p className="guide-note">
              {!isGoodEnough
                ? `You can finish from ${passScore} points.`
                : problem
                  ? 'You still need to meet the extra rule.'
                  : "Finish whenever you're happy with it."}{' '}
              You don't have to use every stem.
            </p>
            <button type="button" className="button primary" disabled={!isGoodEnough || problem !== null} onClick={finish}>
              Finish challenge
            </button>
            <button type="button" className="button" onClick={back.onClick}>
              {back.label}
            </button>
          </>
        )}
      </div>
    </section>
  );
}
