import { levels, nextStop, pathStop, type PathStop } from '../../domain/lessons';
import { lessonPicture } from '../../domain/pictures';
import { puzzles } from '../../domain/puzzles';
import { findStem } from '../builder/builderReducer';
import { BouquetDrawing } from '../drawing/BouquetDrawing';
import { Petal } from '../drawing/Petal';
import { StemPortrait } from '../drawing/StemPortrait';
import { PageHead } from '../PageHead';
import { PassedMark } from '../PassedMark';
import { useFinished } from '../savedIds';

/** Each level is a flower of its own. A petal takes its full color when the lesson is passed. */
const FLOWER_COLORS = ['rose', 'buttercup', 'bluebell', 'poppy', 'lilac', 'cosmos'];

export function LessonList() {
  const finished = useFinished();
  const next = nextStop(finished);
  return (
    <div className="page">
      <PageHead title="Lessons">
        <p className="lead">Six levels, from a first jar to ikebana.</p>
      </PageHead>
      <div className="fan two-ways">
        {next && (
          <a href={next.href}>
            <Petal index={0} color="var(--marigold)" />
            <span>
              {finished.size > 0 ? 'Up next' : 'Start here'}
              <strong>{next.title}</strong>
              {next.firstStep ? `First step: ${next.firstStep}.` : next.goal}
            </span>
            <Portraits stop={next} />
          </a>
        )}
        <a href="#/spot">
          <Petal index={1} color="var(--sky)" />
          <span>
            Ten bouquets, one fault each
            <strong>Spot the problem</strong>
          </span>
          <BouquetDrawing bouquet={puzzles[0]!.broken} />
        </a>
      </div>
      <div className="levels">
        {levels.map(({ title, ids, promise }, i) => (
          <section key={title} className={`level ${FLOWER_COLORS[i]}`} aria-labelledby={`level-${i}`}>
            <h2 id={`level-${i}`}>
              {i + 1}. {title}
            </h2>
            <p>{promise}</p>
            <div className={`level-flower petals-${ids.length}`}>
              <ul>
                {ids.map(pathStop).map((stop, place) => (
                  <li key={stop.id} className={finished.has(stop.id) ? 'passed-petal' : undefined}>
                    <a href={stop.href}>
                      <Petal index={i + place} kind={ids.length === 3 && place === 2 ? 'slim' : 'corner'} />
                      <BouquetDrawing bouquet={lessonPicture(stop.id)} />
                      <strong>{stop.title}</strong>
                      {finished.has(stop.id) && <PassedMark />}
                    </a>
                  </li>
                ))}
              </ul>
              <p className="flower-heart">
                <span aria-hidden="true">
                  {ids.filter((id) => finished.has(id)).length} of {ids.length}
                </span>
                <span className="visually-hidden">
                  {ids.filter((id) => finished.has(id)).length} of {ids.length} passed
                </span>
              </p>
            </div>
          </section>
        ))}
      </div>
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
