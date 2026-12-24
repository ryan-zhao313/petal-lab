import { useState } from 'react';
import { PUZZLE_ANSWERS, puzzles, type Puzzle } from '../../domain/puzzles';
import { TieCrossSection } from '../builder/ScorePanel';
import { BouquetDrawing } from '../drawing/BouquetDrawing';
import { Icon } from '../Icon';
import { PageHead } from '../PageHead';

const CHOICES: Record<Puzzle['answer'], string> = {
  proportion: 'The height',
  balance: 'The mix of stems',
  color: 'The colors',
  silhouette: 'The shape',
  spiral: 'The spiral',
};

export function PuzzlePage() {
  const [index, setIndex] = useState(0);
  const [guess, setGuess] = useState<Puzzle['answer'] | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const puzzle = puzzles[index];

  if (!puzzle) {
    return (
      <div className="page">
        <PageHead title={`You spotted ${correctCount} of ${puzzles.length}`} stemIds={['gerbera', 'tulip']}>
          <p className="lead">Now try it on your own bouquets. What one change would help most?</p>
        </PageHead>
        <div className="puzzle-choices">
          <a className="button primary" href="#/lessons">
            Pick a lesson
          </a>
          <button
            type="button"
            className="button"
            onClick={() => {
              setIndex(0);
              setCorrectCount(0);
            }}
          >
            Play again
          </button>
        </div>
      </div>
    );
  }

  const answer = (choice: Puzzle['answer']) => {
    setGuess(choice);
    if (choice === puzzle.answer) setCorrectCount(correctCount + 1);
  };

  return (
    <div className="page">
      <PageHead title="Spot the problem">
        <p className="lead">
          One thing is wrong. What would you change? {index + 1} of {puzzles.length}
        </p>
      </PageHead>
      <div className="puzzle">
        <div className="idea-pictures">
          <figure>
            <BouquetDrawing bouquet={puzzle.broken} />
            {puzzle.broken.vaseId === null && <TieCrossSection bouquet={puzzle.broken} />}
            {guess && <figcaption>Before</figcaption>}
          </figure>
          {guess && (
            <figure>
              <BouquetDrawing bouquet={puzzle.fixed} />
              {puzzle.fixed.vaseId === null && <TieCrossSection bouquet={puzzle.fixed} />}
              <figcaption>After</figcaption>
            </figure>
          )}
        </div>
        <div>
          <div role="status">
            {guess && (
              <p className="puzzle-why">
                <strong>{guess === puzzle.answer ? 'Yes.' : `Not quite. Look at ${CHOICES[puzzle.answer].toLowerCase()}.`}</strong> {puzzle.why}
              </p>
            )}
          </div>
          <div className="puzzle-choices">
            {guess ? (
              <button
                type="button"
                autoFocus
                className="button primary"
                onClick={() => {
                  setGuess(null);
                  setIndex(index + 1);
                }}
              >
                {index + 1 === puzzles.length ? 'See how you did' : 'Next bouquet'}
              </button>
            ) : (
              PUZZLE_ANSWERS.filter((choice) => choice !== 'spiral' || puzzle.broken.vaseId === null).map((choice) => (
                <button key={choice} type="button" className="button" onClick={() => answer(choice)}>
                  <span className="rule-badge">
                    <Icon name={choice} />
                  </span>
                  {CHOICES[choice]}
                </button>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
