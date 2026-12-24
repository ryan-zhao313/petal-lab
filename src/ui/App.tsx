import { useEffect } from 'react';
import { catalog } from '../domain/catalog';
import { lessons } from '../domain/lessons';
import { budgetChallenges } from '../domain/store';
import { BasicsPage } from './basics/BasicsPage';
import { Builder } from './builder/Builder';
import { DesignsPage } from './designs/DesignsPage';
import { FlowersPage } from './flowers/FlowersPage';
import { GiftPage } from './gift/GiftPage';
import { RemixPage } from './gift/RemixPage';
import { LessonList } from './lessons/LessonList';
import { LessonPage } from './lessons/LessonPage';
import { PuzzlePage } from './puzzles/PuzzlePage';
import { RecipePage } from './recipe/RecipePage';
import { ChallengeList } from './store/ChallengeList';
import { ChallengePage } from './store/ChallengePage';
import { useRoute } from './useRoute';

const EMPTY_BOUQUET = { vaseId: 'classic-cylinder', stems: [] };

const GIFT_PREFIX = 'g=';

const NAV = [
  { path: '/', label: 'Free play' },
  { path: '/lessons', label: 'Lessons' },
  { path: '/store', label: 'Store challenges' },
  { path: '/designs', label: 'Designs' },
  { path: '/flowers', label: 'Flowers' },
  { path: '/basics', label: 'Basics' },
];

export function App() {
  const route = useRoute();
  const [, section = '', id] = route.split('/');
  const isGift = route.startsWith(GIFT_PREFIX);

  useEffect(() => {
    // The page heading is the best name for the tab, whichever page is showing.
    const heading = document.querySelector('h1')?.textContent;
    document.title = heading ? `${heading} | PetalLab` : 'PetalLab';
    window.scrollTo(0, 0);
  }, [route]);

  return (
    <>
      <header className="site-header">
        <a className="brand" href="#/">
          PetalLab
        </a>
        <nav aria-label="Main">
          {NAV.map(({ path, label }) => (
            <a key={path} href={`#${path}`} aria-current={!isGift && path === `/${section}` ? 'page' : undefined}>
              {label}
            </a>
          ))}
        </nav>
      </header>
      <main>
        {isGift ? <GiftPage link={route.slice(GIFT_PREFIX.length)} /> : <Page section={section} id={id} />}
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
          <Builder slot="free" rubric={catalog.rubrics[0]!} start={EMPTY_BOUQUET} canChangeColor canFilterBySeason />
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
    case 'designs':
      return <DesignsPage />;
    case 'flowers':
      return <FlowersPage />;
    case 'basics':
      return <BasicsPage />;
    case 'spot':
      return <PuzzlePage />;
    case 'recipe':
      return <RecipePage link={id ?? ''} />;
    case 'remix':
      return <RemixPage link={id ?? ''} />;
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
