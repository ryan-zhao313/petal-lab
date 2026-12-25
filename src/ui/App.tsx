import { useEffect, useRef, useState } from 'react';
import { catalog } from '../domain/catalog';
import { basin, ikebanaStyles } from '../domain/ikebana';
import { lessons } from '../domain/lessons';
import { challenges } from '../domain/store';
import { dealSurprise } from '../domain/surprise';
import { HowToPage } from './basics/HowToPage';
import { BarEnd } from './barEnd';
import { Builder } from './builder/Builder';
import { DesignsPage } from './designs/DesignsPage';
import { FlowersPage } from './flowers/FlowersPage';
import { focusHeading } from './focusHeading';
import { GiftPage } from './gift/GiftPage';
import { RemixPage } from './gift/RemixPage';
import { HomePage } from './home/HomePage';
import { LessonList } from './lessons/LessonList';
import { LessonPage } from './lessons/LessonPage';
import { PageHead } from './PageHead';
import { PuzzlePage } from './puzzles/PuzzlePage';
import { RecipePage } from './recipe/RecipePage';
import { ChallengeList } from './store/ChallengeList';
import { ChallengePage } from './store/ChallengePage';
import { SurprisePage } from './store/SurprisePage';
import { useHeightOnPage } from './useHeightOnPage';
import { useRoute } from './useRoute';

const EMPTY_BOUQUET = { vaseId: 'classic-cylinder', stems: [] };

const EMPTY_BASIN = { vaseId: basin.id, stems: [] };

const GIFT_PREFIX = 'g=';

const NAV: readonly { section: string; label: string }[] = [
  { section: 'bar', label: 'Bouquet bar' },
  { section: 'lessons', label: 'Lessons' },
  { section: 'store', label: 'Challenges' },
  { section: 'designs', label: 'Designs' },
  { section: 'flowers', label: 'Flowers' },
  { section: 'basics', label: 'How to' },
];

/** Pages without a menu link of their own belong to the menu item that leads to them. */
const PARENTS: Record<string, string> = { spot: 'lessons', ikebana: 'basics' };

export function App() {
  const route = useRoute();
  const [, section = '', id] = route.split('/');
  const [barEnd, setBarEnd] = useState<HTMLElement | null>(null);
  const isGift = route.startsWith(GIFT_PREFIX);
  const current = isGift ? undefined : (PARENTS[section] ?? section);

  useHeightOnPage(route);
  const shownRoute = useRef(route);

  useEffect(() => {
    // The page heading is the best name for the tab, whichever page is showing.
    const heading = document.querySelector('h1')?.textContent;
    document.title = heading ? `${heading} | PetalLab` : 'PetalLab';
    if (shownRoute.current === route) return;
    shownRoute.current = route;
    focusHeading();
  }, [route]);

  return (
    <div className="site" data-section={isGift ? 'gift' : current || 'home'} data-topic={current === 'basics' ? id : undefined}>
      <header className="site-header">
        <a className="brand" href="#/">
          PetalLab
        </a>
        <nav aria-label="Main">
          {NAV.map(({ section: to, label }) => (
            <a key={to} href={`#/${to}`} aria-current={to === current ? 'page' : undefined}>
              <span>{label}</span>
            </a>
          ))}
        </nav>
        <div className="bar-end" ref={setBarEnd} />
      </header>
      <main>
        <BarEnd value={barEnd}>{isGift ? <GiftPage link={route.slice(GIFT_PREFIX.length)} /> : <Page section={section} id={id} />}</BarEnd>
      </main>
    </div>
  );
}

function Page({ section, id }: { section: string; id?: string }) {
  switch (section) {
    case '':
      return <HomePage />;
    case 'bar':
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
      const surprise = id && dealSurprise(id);
      if (surprise) return <SurprisePage key={surprise.id} surprise={surprise} />;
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
      <PageHead title="That page isn't here">
        <p className="lead">The link may be old.</p>
        <a className="button primary" href="#/bar">
          Build a bouquet instead
        </a>
      </PageHead>
    </div>
  );
}
