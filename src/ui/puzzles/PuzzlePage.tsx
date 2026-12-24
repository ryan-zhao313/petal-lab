import { useState } from 'react';
import { PUZZLE_ANSWERS, puzzles, type Puzzle } from '../../domain/puzzles';
import { TieCrossSection } from '../builder/ScorePanel';
import { BouquetDrawing } from '../drawing/BouquetDrawing';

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
        <h1>
          You spotted {correctCount} of {puzzles.length}
        </h1>
        <p className="lead">Now try it on your own bouquets. Step back, squint, and ask what one change would help most.</p>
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
      <h1>Spot the problem</h1>
      <p className="lead">
        One thing is wrong with this bouquet. What would you change? {index + 1} of {puzzles.length}
      </p>
      <div className="idea-pictures puzzle-pictures">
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
              {CHOICES[choice]}
            </button>
          ))
        )}
      </div>
    </div>
  );
}
