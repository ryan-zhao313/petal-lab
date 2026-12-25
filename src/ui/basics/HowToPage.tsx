import type { CSSProperties, ReactNode } from 'react';
import { FreshTopic } from './FreshTopic';
import { HandsTopic } from './HandsTopic';
import { IdeasTopic } from './IdeasTopic';
import { IkebanaTopic } from './IkebanaTopic';
import { OpenTopic } from './OpenTopic';
import { HeadPicture } from '../drawing/HeadPicture';
import { PageHead } from '../PageHead';
import { StylesTopic } from './StylesTopic';
import { ToolsTopic } from './ToolsTopic';
import { VasesTopic } from './VasesTopic';

const topics: readonly { id: string; name: string; title: string; lead: string; body: ReactNode }[] = [
  { id: 'hands', name: 'Hands on', title: 'Strip, sort, cut, tie and wrap', lead: 'Prep, tie and wrap, in order. The bow is last.', body: <HandsTopic /> },
  { id: 'tools', name: 'Tools', title: 'What you need', lead: 'Start with the first four. You probably own most of them.', body: <ToolsTopic /> },
  {
    id: 'ideas',
    name: 'Five ideas',
    title: 'What makes a good bouquet',
    lead: 'The score checks the first four. Spiral is for bunches tied by hand.',
    body: <IdeasTopic />,
  },
  {
    id: 'fresh',
    name: 'Stay fresh',
    title: 'Buying and care',
    lead: 'What to look for in the bucket, and what to do once you are home.',
    body: <FreshTopic />,
  },
  { id: 'open', name: 'Open up', title: 'Help a flower open', lead: 'How to get buds open before you need them.', body: <OpenTopic /> },
  { id: 'vases', name: 'Vases', title: 'Choose the vase first', lead: 'The vase sets height, width and stem count.', body: <VasesTopic /> },
  { id: 'styles', name: 'Styles', title: 'Five bouquet styles', lead: 'Try them one at a time and keep what you like.', body: <StylesTopic /> },
  {
    id: 'ikebana',
    name: 'Ikebana',
    title: 'Your first ikebana',
    lead: 'Three stems, one shallow basin and a lot of open space. Each Japanese school has its own measurements.',
    body: <IkebanaTopic />,
  },
];

/** How far the big bloom turns from one topic to the next. */
const TURN_DEGREES = 32;

export function HowToPage({ topicId }: { topicId?: string }) {
  const topic = topics.find(({ id }) => id === topicId) ?? topics[0]!;
  return (
    <div className="page how-to">
      <nav className="topics" aria-label="How to">
        <span className="topics-bloom" style={{ rotate: `${topics.indexOf(topic) * -TURN_DEGREES}deg` }}>
          <HeadPicture id="dahlia" />
        </span>
        {topics.map(({ id, name }, i) => (
          <a
            key={id}
            style={{ '--at': i - (topics.length - 1) / 2 } as CSSProperties}
            href={`#/basics/${id}`}
            aria-current={id === topic.id ? 'page' : undefined}
          >
            <span>{name}</span>
          </a>
        ))}
      </nav>
      <div>
        <PageHead title={topic.title}>
          <p className="lead">{topic.lead}</p>
        </PageHead>
        {topic.body}
        <p className="page-next">
          <a className="button primary" href="#/lessons">
            Practice in a lesson
          </a>
        </p>
      </div>
    </div>
  );
}
