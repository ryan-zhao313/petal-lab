import { useState, type CSSProperties } from 'react';
import { levels, nextStop, pathStop } from '../../domain/lessons';
import { lessonPicture } from '../../domain/pictures';
import { BouquetDrawing } from '../drawing/BouquetDrawing';
import { HeadPicture } from '../drawing/HeadPicture';
import { PageHead } from '../PageHead';
import { PassedMark } from '../PassedMark';
import { useFinished } from '../savedIds';

/** One flower for each level. Later levels grow taller. */
const LEVEL_FLOWERS = ['gerbera', 'anemone', 'dahlia', 'peony', 'sunflower', 'camellia'];

export function LessonList() {
  const finished = useFinished();
  const next = nextStop(finished);
  const [open, setOpen] = useState(() =>
    Math.max(
      0,
      levels.findIndex(({ ids }) => next && ids.includes(next.id)),
    ),
  );
  const { title, promise, ids } = levels[open]!;
  const countPassed = (stops: readonly string[]) => stops.filter((id) => finished.has(id)).length;
  return (
    <div className="page meadow">
      <PageHead title="Lessons">
        <p className="lead">Six levels, from a first jar to ikebana. A flower grows as you pass its lessons.</p>
        <div className="head-actions">
          {next && (
            <a className="button primary" href={next.href}>
              {finished.size > 0 ? 'Up next' : 'Start here'}: {next.title}
            </a>
          )}
          <a className="button" href="#/spot">
            Spot the problem
          </a>
        </div>
      </PageHead>
      <ul className="meadow-flowers" aria-label="Levels">
        {levels.map((level, i) => (
          <li key={level.title} style={{ '--grown': i / (levels.length - 1), '--open': countPassed(level.ids) / level.ids.length } as CSSProperties}>
            <button type="button" aria-pressed={i === open} onClick={() => setOpen(i)}>
              <HeadPicture id={LEVEL_FLOWERS[i]!} />
              <i aria-hidden="true" />
              <span>{level.title}</span>
            </button>
          </li>
        ))}
      </ul>
      <section key={open} className="meadow-ground" aria-labelledby="level">
        <div>
          <h2 id="level">{title}</h2>
          <p>{promise}</p>
          {countPassed(ids) > 0 && (
            <p>
              {countPassed(ids)} of {ids.length} passed
            </p>
          )}
        </div>
        <ul>
          {ids.map(pathStop).map((stop) => (
            <li key={stop.id}>
              <a href={stop.href}>
                <BouquetDrawing bouquet={lessonPicture(stop.id)} />
                <strong>{stop.title}</strong>
                {finished.has(stop.id) && <PassedMark />}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
