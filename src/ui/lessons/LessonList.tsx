import { useState } from 'react';
import { levels, nextStop, pathStop, type PathStop } from '../../domain/lessons';
import { puzzles } from '../../domain/puzzles';
import { findStem } from '../builder/builderReducer';
import { Chips } from '../Chips';
import { BouquetDrawing } from '../drawing/BouquetDrawing';
import { StemPortrait } from '../drawing/StemPortrait';
import { PageHead } from '../PageHead';
import { PassedMark } from '../PassedMark';
import { useFinished } from '../savedIds';

const levelChoices = levels.map(({ title }, i) => ({ id: title, name: `${i + 1}. ${title}` }));

export function LessonList() {
  const finished = useFinished();
  const next = nextStop(finished);
  const [levelTitle, setLevelTitle] = useState(() => (levels.find(({ ids }) => next && ids.includes(next.id)) ?? levels[0]!).title);
  const { ids, promise } = levels.find(({ title }) => title === levelTitle)!;

  return (
    <div className="page">
      <PageHead title="Lessons" stemIds={['tulip', 'gerbera', 'anemone']}>
        <p className="lead">Six small levels, from your first jar to ikebana.</p>
      </PageHead>
      <div className="feature-cards">
        {next && (
          <a className="feature-card rose" href={next.href}>
            <Portraits stop={next} />
            <span>
              <strong>{next.title}</strong>
              <span>{finished.size > 0 ? 'Up next for you' : 'Start here'}</span>
            </span>
          </a>
        )}
        <a className="feature-card water" href="#/spot">
          <BouquetDrawing bouquet={puzzles[0]!.broken} />
          <span>
            <strong>Spot the problem</strong>
            <span>What would you change?</span>
          </span>
        </a>
      </div>
      <section className="lesson-group">
        <Chips label="Levels" options={levelChoices} value={levelTitle} onChange={setLevelTitle} />
        <p className="row-note">
          {promise} {ids.filter((id) => finished.has(id)).length} of {ids.length} passed.
        </p>
        <LessonTiles items={ids.map(pathStop)} finished={finished} />
      </section>
    </div>
  );
}

function LessonTiles({ items, finished }: { items: readonly PathStop[]; finished: ReadonlySet<string> }) {
  return (
    <ul className="tiles">
      {items.map((stop) => (
        <li key={stop.id}>
          <a href={stop.href}>
            <Portraits stop={stop} />
            <strong>{stop.title}</strong>
            <span>{stop.goal}</span>
            {finished.has(stop.id) && <PassedMark />}
          </a>
        </li>
      ))}
    </ul>
  );
}

function Portraits({ stop }: { stop: PathStop }) {
  return (
    <span className="tile-picture">
      {[...new Set(stop.stemIds)].slice(0, 2).map((id) => {
        const stem = findStem(id);
        return stem && <StemPortrait key={id} stem={stem} />;
      })}
    </span>
  );
}
