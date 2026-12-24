import { useState } from 'react';
import { lessonForDate, lessonGroups, lessons, type Lesson } from '../../domain/lessons';
import { PACK_PUBLIC_KEY, packs } from '../../domain/packs';
import { puzzles } from '../../domain/puzzles';
import { findStem } from '../builder/builderReducer';
import { Chips } from '../Chips';
import { BouquetDrawing } from '../drawing/BouquetDrawing';
import { StemPortrait } from '../drawing/StemPortrait';
import { Icon } from '../Icon';
import { PackOffer } from '../packs/PackOffer';
import { PageHead } from '../PageHead';
import { useFinished, useUnlockedPacks } from '../savedIds';

const groupChoices = lessonGroups.map(({ title }) => ({ id: title, name: title }));

export function LessonList() {
  const finished = useFinished();
  const unlocked = useUnlockedPacks();
  const today = lessonForDate(new Date());
  const [groupTitle, setGroupTitle] = useState(() => (lessonGroups.find(({ lessonIds }) => !lessonIds.every((id) => finished.has(id))) ?? lessonGroups[0]!).title);
  const { lessonIds } = lessonGroups.find(({ title }) => title === groupTitle)!;

  return (
    <div className="page">
      <PageHead title="Lessons" stemIds={['tulip', 'gerbera', 'anemone']}>
        <p className="lead">Five minutes each, in any order.</p>
      </PageHead>
      <div className="feature-cards">
        <a className="feature-card rose" href={`#/lessons/${today.id}`}>
          <Portraits lesson={today} />
          <span>
            <strong>{today.title}</strong>
            <span>Today's lesson</span>
          </span>
        </a>
        <a className="feature-card water" href="#/spot">
          <BouquetDrawing bouquet={puzzles[0]!.broken} />
          <span>
            <strong>Spot the problem</strong>
            <span>What would you change?</span>
          </span>
        </a>
      </div>
      <section className="lesson-group">
        <Chips label="Kinds of lessons" options={groupChoices} value={groupTitle} onChange={setGroupTitle} />
        <p className="row-note">
          {lessonIds.filter((id) => finished.has(id)).length} of {lessonIds.length} passed
        </p>
        <LessonTiles items={lessonIds.map((id) => lessons.find((lesson) => lesson.id === id)!)} finished={finished} />
      </section>
      {PACK_PUBLIC_KEY &&
        packs.map((pack) => (
          <section key={pack.id} className="lesson-group">
            <h2>{pack.title}</h2>
            <p className="lead">{pack.description}</p>
            <LessonTiles items={lessons.filter(({ packId }) => packId === pack.id)} finished={finished} />
            {!unlocked.has(pack.id) && <PackOffer pack={pack} />}
          </section>
        ))}
    </div>
  );
}

function LessonTiles({ items, finished }: { items: readonly Lesson[]; finished: ReadonlySet<string> }) {
  return (
    <ul className="tiles">
      {items.map((lesson) => (
        <li key={lesson.id}>
          <a href={`#/lessons/${lesson.id}`}>
            <Portraits lesson={lesson} />
            <strong>{lesson.title}</strong>
            <span>{lesson.goal}</span>
            {finished.has(lesson.id) && <PassedMark />}
          </a>
        </li>
      ))}
    </ul>
  );
}

export const PassedMark = () => (
  <span className="passed-mark">
    <Icon name="check" /> Passed
  </span>
);

function Portraits({ lesson }: { lesson: Lesson }) {
  return (
    <span className="tile-picture">
      {lesson.stemIds.slice(0, 2).map((id) => {
        const stem = findStem(id);
        return stem && <StemPortrait key={id} stem={stem} />;
      })}
    </span>
  );
}
