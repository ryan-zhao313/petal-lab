import { lessonForDate, lessonGroups, lessons, type Lesson } from '../../domain/lessons';
import { PACK_PUBLIC_KEY, packs } from '../../domain/packs';
import { findStem } from '../builder/builderReducer';
import { StemPortrait } from '../drawing/StemPortrait';
import { Icon } from '../Icon';
import { PackOffer } from '../packs/PackOffer';
import { useFinished, useUnlockedPacks } from '../savedIds';

export function LessonList() {
  const finished = useFinished();
  const unlocked = useUnlockedPacks();
  const today = lessonForDate(new Date());

  return (
    <div className="page">
      <h1>Lessons</h1>
      <p className="lead">
        Five minutes each, in any order. Or <a href="#/spot">Spot the problem</a> in ten bouquets.
      </p>
      <a className="today" href={`#/lessons/${today.id}`}>
        <Portraits lesson={today} count={3} />
        <span>
          <strong>{today.title}</strong>
          <span>Today's lesson. {today.goal}</span>
        </span>
      </a>
      {lessonGroups.map(({ title, lessonIds }) => (
        <section key={title} className="lesson-group">
          <h2>{title}</h2>
          <p className="row-note">
            {lessonIds.filter((id) => finished.has(id)).length} of {lessonIds.length} passed
          </p>
          <LessonRows items={lessonIds.map((id) => lessons.find((lesson) => lesson.id === id)!)} finished={finished} />
        </section>
      ))}
      {PACK_PUBLIC_KEY &&
        packs.map((pack) => (
          <section key={pack.id} className="lesson-group">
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
    <ul className="picture-rows">
      {items.map((lesson) => (
        <li key={lesson.id}>
          <a href={`#/lessons/${lesson.id}`}>
            <Portraits lesson={lesson} count={1} />
            <span>
              <strong>{lesson.title}</strong>
              <span>{lesson.goal}</span>
              {finished.has(lesson.id) && (
                <span className="row-note passed-mark">
                  <Icon name="check" /> Passed
                </span>
              )}
            </span>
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
