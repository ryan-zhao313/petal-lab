import { useEffect, useRef, useState } from 'react';
import { catalog } from '../domain/catalog';
import { basin, ikebanaStyles } from '../domain/ikebana';
import { lessons } from '../domain/lessons';
import { challenges } from '../domain/store';
import { HowToPage } from './basics/HowToPage';
import { BarEnd } from './barEnd';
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

const EMPTY_BASIN = { vaseId: basin.id, stems: [] };

const GIFT_PREFIX = 'g=';

const NAV = [
  { path: '/', label: 'Bouquet bar' },
  { path: '/lessons', label: 'Lessons' },
  { path: '/store', label: 'Challenges' },
  { path: '/designs', label: 'Designs' },
  { path: '/flowers', label: 'Flowers' },
  { path: '/basics', label: 'How to' },
];

export function App() {
  const route = useRoute();
  const [, section = '', id] = route.split('/');
  const [barEnd, setBarEnd] = useState<HTMLElement | null>(null);
  const nav = useRef<HTMLElement>(null);
  const isGift = route.startsWith(GIFT_PREFIX);

  useEffect(() => {
    // The page heading is the best name for the tab, whichever page is showing.
    const heading = document.querySelector('h1')?.textContent;
    document.title = heading ? `${heading} | PetalLab` : 'PetalLab';
    window.scrollTo(0, 0);
  }, [route]);

  // On a phone the menu is wider than the screen, so bring the current page's link into view.
  useEffect(() => {
    const link = nav.current?.querySelector<HTMLElement>('[aria-current]');
    if (link) nav.current!.scrollLeft = link.offsetLeft - 48;
  }, [section]);

  return (
    <>
      <header className="site-header">
        <a className="brand" href="#/">
          PetalLab
        </a>
        <nav ref={nav} aria-label="Main">
          {NAV.map(({ path, label }) => (
            <a key={path} href={`#${path}`} aria-current={!isGift && path === `/${section}` ? 'page' : undefined}>
              {label}
            </a>
          ))}
        </nav>
        <div className="bar-end" ref={setBarEnd} />
      </header>
      <main>
        <BarEnd value={barEnd}>{isGift ? <GiftPage link={route.slice(GIFT_PREFIX.length)} /> : <Page section={section} id={id} />}</BarEnd>
      </main>
    </>
  );
}

function Page({ section, id }: { section: string; id?: string }) {
  switch (section) {
    case '':
      return (
        <>
          <h1 className="visually-hidden">Bouquet bar</h1>
          <Builder key="free" slot="free" rubric={catalog.rubrics[0]!} start={EMPTY_BOUQUET} hasShelf canChangeColor />
        </>
      );
    case 'lessons': {
      const lesson = lessons.find((item) => item.id === id);
      if (lesson) return <LessonPage lesson={lesson} />;
      return id ? <NotFound /> : <LessonList />;
    }
    case 'store': {
      const challenge = challenges.find((item) => item.id === id);
      if (challenge) return <ChallengePage key={challenge.id} challenge={challenge} />;
      return id ? <NotFound /> : <ChallengeList />;
    }
    case 'designs':
      return <DesignsPage />;
    case 'flowers':
      return <FlowersPage />;
    case 'basics':
      return <HowToPage topicId={id} />;
    case 'ikebana':
      if (id && !ikebanaStyles.some((style) => style.id === id)) return <NotFound />;
      return (
        <>
          <h1 className="visually-hidden">Ikebana bowl</h1>
          <Builder key={`ikebana ${id}`} slot="ikebana" rubric={catalog.rubrics[0]!} start={EMPTY_BASIN} startStyleId={id} hasShelf canChangeColor />
        </>
      );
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
