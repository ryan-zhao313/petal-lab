import { lessonForDate, lessons, type Lesson } from '../../domain/lessons';
import { StemPortrait } from '../drawing/StemPortrait';
import { findStem } from '../builder/builderReducer';
import { useFinished } from '../finished';

export function LessonList() {
  const finished = useFinished();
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
      <h1>All lessons</h1>
      <ul className="row-list">
        {lessons.map((lesson) => (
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
    </div>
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
