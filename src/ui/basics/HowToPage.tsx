import type { ReactNode } from 'react';
import { FreshTopic } from './FreshTopic';
import { HandsTopic } from './HandsTopic';
import { IdeasTopic } from './IdeasTopic';
import { IkebanaTopic } from './IkebanaTopic';
import { OpenTopic } from './OpenTopic';
import { PageHead } from '../PageHead';
import { PaperIcon, type PaperIconName } from '../PaperIcon';
import { StylesTopic } from './StylesTopic';
import { ToolsTopic } from './ToolsTopic';
import { VasesTopic } from './VasesTopic';

const topics: readonly { id: string; name: string; icon: PaperIconName; title: string; lead: string; body: ReactNode }[] = [
  { id: 'hands', name: 'Hands on', icon: 'bow', title: 'Strip, sort, cut, tie and wrap', lead: 'Six small jobs, bow included. Do them in this order and the arranging gets easy.', body: <HandsTopic /> },
  { id: 'tools', name: 'Tools', icon: 'snips', title: 'What you need', lead: 'Start with the first four. You probably own most of them.', body: <ToolsTopic /> },
  { id: 'ideas', name: 'Five ideas', icon: 'bulb', title: 'Five ideas behind every good bouquet', lead: 'These are the things the coach looks at. Learn them first, then break them on purpose.', body: <IdeasTopic /> },
  { id: 'fresh', name: 'Stay fresh', icon: 'drop', title: 'Pick them fresh, keep them fresh', lead: 'What to look for in the bucket, and what to do once you are home.', body: <FreshTopic /> },
  { id: 'open', name: 'Open up', icon: 'tulip', title: 'Help a flower open', lead: 'Shut buds are fresh buds. Here is how to wake them up in time.', body: <OpenTopic /> },
  { id: 'vases', name: 'Vases', icon: 'jug', title: 'Choose the vase first', lead: 'It decides how tall, how wide and how many.', body: <VasesTopic /> },
  { id: 'styles', name: 'Styles', icon: 'painting', title: 'Five ways to see a bouquet', lead: 'There is no single right look. Try one style at a time and keep the one that feels like you.', body: <StylesTopic /> },
  { id: 'ikebana', name: 'Ikebana', icon: 'branch', title: 'Your first ikebana', lead: 'Three stems, one shallow basin and a lot of open space. Each Japanese school has its own measurements.', body: <IkebanaTopic /> },
];

export function HowToPage({ topicId }: { topicId?: string }) {
  const topic = topics.find(({ id }) => id === topicId) ?? topics[0]!;
  return (
    <div className="page wide">
      <PageHead
        title={topic.title}
        menu={
          <nav className="topics" aria-label="How to">
            {topics.map(({ id, name, icon }) => (
              <a key={id} href={`#/basics/${id}`} aria-current={id === topic.id ? 'page' : undefined}>
                <PaperIcon name={icon} />
                {name}
              </a>
            ))}
          </nav>
        }
      >
        <p className="lead">{topic.lead}</p>
      </PageHead>
      {topic.body}
      <p className="page-next">
        <a className="button primary" href="#/lessons">
          Practice in a lesson
        </a>
      </p>
    </div>
  );
}
