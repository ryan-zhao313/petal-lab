import { catalog } from '../domain/catalog';
import { lessons } from '../domain/lessons';
import { budgetChallenges } from '../domain/store';
import { Builder } from './builder/Builder';
import { LessonList } from './lessons/LessonList';
import { LessonPage } from './lessons/LessonPage';
import { ChallengeList } from './store/ChallengeList';
import { ChallengePage } from './store/ChallengePage';
import { useRoute } from './useRoute';

const EMPTY_BOUQUET = { vaseId: 'classic-cylinder', stems: [] };

const NAV = [
  { path: '/', label: 'Free play' },
  { path: '/lessons', label: 'Lessons' },
  { path: '/store', label: 'Store challenges' },
];

export function App() {
  const route = useRoute();
  const [, section = '', id] = route.split('/');

  return (
    <>
      <header className="site-header">
        <a className="brand" href="#/">
          PetalLab
        </a>
        <nav aria-label="Main">
          {NAV.map(({ path, label }) => (
            <a key={path} href={`#${path}`} aria-current={path === `/${section}` ? 'page' : undefined}>
              {label}
            </a>
          ))}
        </nav>
      </header>
      <main>
        <Page section={section} id={id} />
      </main>
    </>
  );
}

function Page({ section, id }: { section: string; id?: string }) {
  switch (section) {
    case '':
      return (
        <>
          <h1 className="visually-hidden">Free play</h1>
          <Builder slot="free" rubric={catalog.rubrics[0]!} start={EMPTY_BOUQUET} />
        </>
      );
    case 'lessons': {
      const lesson = lessons.find((item) => item.id === id);
      if (lesson) return <LessonPage lesson={lesson} />;
      return id ? <NotFound /> : <LessonList />;
    }
    case 'store': {
      const challenge = budgetChallenges.find((item) => item.id === id);
      if (challenge) return <ChallengePage key={challenge.id} challenge={challenge} />;
      return id ? <NotFound /> : <ChallengeList />;
    }
    default:
      return <NotFound />;
  }
}

function NotFound() {
  return (
    <div className="page">
      <h1>That page isn't here</h1>
      <p className="lead">
        The link may be old. <a href="#/">Build a bouquet instead</a>
      </p>
    </div>
  );
}
