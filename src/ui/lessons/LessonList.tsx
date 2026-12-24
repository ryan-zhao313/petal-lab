import { lessonForDate, lessons, type Lesson } from '../../domain/lessons';
import { packs } from '../../domain/packs';
import { StemPortrait } from '../drawing/StemPortrait';
import { findStem } from '../builder/builderReducer';
import { PackOffer } from '../packs/PackOffer';
import { useFinished, useUnlockedPacks } from '../savedIds';

export function LessonList() {
  const finished = useFinished();
  const unlocked = useUnlockedPacks();
  const today = lessonForDate(new Date());

  return (
    <div className="page">
      <a className="today" href={`#/lessons/${today.id}`}>
        <Portraits lesson={today} count={3} />
        <span>
          <span className="today-label">Today's lesson</span>
          <strong>{today.title}</strong>
          <span>{today.goal}</span>
        </span>
      </a>
      <h1>Lessons</h1>
      <p className="lead">
        Short on time? <a href="#/spot">Spot the problem</a> in eight bouquets.
      </p>
      <LessonRows items={lessons.filter(({ packId }) => packId === null)} finished={finished} />
      {packs.map((pack) => (
        <section key={pack.id} className="pack">
          <h2>{pack.title}</h2>
          <p className="lead">{pack.description}</p>
          <LessonRows items={lessons.filter(({ packId }) => packId === pack.id)} finished={finished} />
          {!unlocked.has(pack.id) && <PackOffer pack={pack} />}
        </section>
      ))}
    </div>
  );
}

function LessonRows({ items, finished }: { items: readonly Lesson[]; finished: ReadonlySet<string> }) {
  return (
    <ul className="row-list">
      {items.map((lesson) => (
        <li key={lesson.id}>
          <a href={`#/lessons/${lesson.id}`}>
            <Portraits lesson={lesson} count={1} />
            <span>
              <strong>{lesson.title}</strong>
              <span>{lesson.goal}</span>
            </span>
            {finished.has(lesson.id) && <span className="badge">Passed</span>}
          </a>
        </li>
      ))}
    </ul>
  );
}

function Portraits({ lesson, count }: { lesson: Lesson; count: number }) {
  return (
    <span className="portraits">
      {lesson.stemIds.slice(0, count).map((id) => {
        const stem = findStem(id);
        return stem && <StemPortrait key={id} stem={stem} />;
      })}
    </span>
  );
}
