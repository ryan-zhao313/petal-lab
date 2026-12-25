import { levels, nextStop, pathStop, type PathStop } from '../../domain/lessons';
import { lessonPicture } from '../../domain/pictures';
import { puzzles } from '../../domain/puzzles';
import { findStem } from '../builder/builderReducer';
import { BouquetDrawing } from '../drawing/BouquetDrawing';
import { StemPortrait } from '../drawing/StemPortrait';
import { PageHead } from '../PageHead';
import { PassedMark } from '../PassedMark';
import { useFinished } from '../savedIds';

export function LessonList() {
  const finished = useFinished();
  const next = nextStop(finished);
  return (
    <div className="page">
      <PageHead title="Lessons">
        <p className="lead">Six levels, from a first jar to ikebana.</p>
      </PageHead>
      <div className="window">
        {next && (
          <a className="wall marigold" href={next.href}>
            <span className="window-text">
              {finished.size > 0 ? 'Up next' : 'Start here'}
              <strong>{next.title}</strong>
              {next.firstStep ? `First step: ${next.firstStep}.` : next.goal}
            </span>
            <Portraits stop={next} />
          </a>
        )}
        <a className="wall sky" href="#/spot">
          <span className="window-text">
            Ten bouquets, one fault each
            <strong>Spot the problem</strong>
          </span>
          <BouquetDrawing bouquet={puzzles[0]!.broken} />
        </a>
      </div>
      {levels.map(({ title, ids, promise }, i) => (
        <section key={title} className="level" aria-labelledby={`level-${i}`}>
          <div>
            <h2 id={`level-${i}`}>
              {i + 1}. {title}
            </h2>
            <p>{promise}</p>
            <p className="row-note">
              {ids.filter((id) => finished.has(id)).length} of {ids.length} passed
            </p>
          </div>
          <ul>
            {ids.map(pathStop).map((stop) => (
              <li key={stop.id}>
                <a href={stop.href}>
                  <BouquetDrawing bouquet={lessonPicture(stop.id)} />
                  <span>
                    <strong>{stop.title}</strong>
                    {stop.goal}
                  </span>
                  {finished.has(stop.id) && <PassedMark />}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function Portraits({ stop }: { stop: PathStop }) {
  return (
    <span className="stems">
      {[...new Set(stop.stemIds)].slice(0, 3).map((id) => {
        const stem = findStem(id);
        return stem && <StemPortrait key={id} stem={stem} />;
      })}
    </span>
  );
}
