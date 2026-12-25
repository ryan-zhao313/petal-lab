import type { ReactNode } from 'react';
import { buyingTips, careSteps, rescues } from '../../domain/flowerGuide';
import { findStem } from '../builder/builderReducer';
import { Bloom } from '../drawing/Bloom';
import { Petal } from '../drawing/Petal';
import { Flower, Leaf, Table } from './stepParts';

const CLEAR = '#a9cbe0';
const CLOUDY = '#b3b08a';

const Bucket = ({ water }: { water: string }) => (
  <>
    <Table y={54} />
    <Flower id="tulip" x={22} y={12} turn={-8} length={38} />
    <Flower id="tulip" x={30} y={9} length={42} />
    <Flower id="tulip" x={38} y={12} turn={8} length={38} />
    <path d="M15 28H45L42 54H18Z" fill={water} fillOpacity={0.75} stroke="#8b9fb5" strokeWidth={0.8} strokeLinejoin="round" />
  </>
);

const StemEnd = ({ hex, cut }: { hex: string; cut: string }) => (
  <>
    <path d="M22 0H38V38L22 48Z" fill="#6c9a68" />
    <path d="M22 32H38V38L22 48Z" fill={hex} />
    <path d="M22 48L38 38V41.5L22 51.5Z" fill={cut} />
  </>
);

const checks: readonly { title: string; fresh: ReactNode; tired: ReactNode; freshText: string; tiredText: string }[] = [
  {
    title: 'The neck',
    fresh: <Flower id="rose" x={30} y={14} length={50} leaves={[14, 22]} />,
    tired: (
      <>
        <path d="M30 60V24C30 13 42 13 43 23" fill="none" stroke="#5f8a5c" strokeWidth={0.8} />
        <Leaf x={30} y={34} turn={38} hex="#a9a45c" />
        <Leaf x={30} y={42} turn={-38} side={-1} hex="#a9a45c" />
        <g transform="translate(43 25) rotate(172)">
          <Bloom stem={findStem('rose')!} />
        </g>
      </>
    ),
    freshText: 'The head stands up and feels firm.',
    tiredText: 'The head nods and feels soft.',
  },
  {
    title: 'The leaves',
    fresh: <Flower id="carnation" x={30} y={10} length={52} leaves={[14, 22, 30, 38]} />,
    tired: <Flower id="carnation" x={30} y={10} length={52} leaves={[14, 22, 30, 38]} leafHex="#c9b04c" />,
    freshText: 'Green, crisp leaves.',
    tiredText: 'Yellow or slimy leaves.',
  },
  {
    title: 'The water',
    fresh: <Bucket water={CLEAR} />,
    tired: <Bucket water={CLOUDY} />,
    freshText: 'You can see through it.',
    tiredText: 'Cloudy water blocks the stems.',
  },
  {
    title: 'The stem ends',
    fresh: <StemEnd hex="#6c9a68" cut="#c9dcb8" />,
    tired: <StemEnd hex="#7d6a45" cut="#a5875a" />,
    freshText: 'Green, with a clean cut.',
    tiredText: 'Brown, dry or soft.',
  },
];

export function FreshTopic() {
  const parts = [
    { id: 'buying-tips', title: 'Pick a fresh bunch', items: buyingTips },
    { id: 'care-steps', title: 'Make it last', items: careSteps },
    { id: 'rescues', title: 'When something goes wrong', items: rescues.map(({ problem, fix }) => ({ title: problem, text: fix })) },
  ];
  return (
    <>
      <section className="checks" aria-labelledby="checks">
        <h2 id="checks">Fresh or tired?</h2>
        <p className="lead">Four quick looks before you pick a bunch. Tulips that bend are the exception. They do that when they are perfectly well.</p>
        <ul>
          {checks.map(({ title, fresh, tired, freshText, tiredText }, i) => (
            <li key={title}>
              <h3>{title}</h3>
              <div className="fan">
                <figure className="fresh">
                  <Petal index={i} />
                  <svg viewBox="0 0 60 60" aria-hidden="true">
                    {fresh}
                  </svg>
                  <figcaption>
                    <strong>Fresh.</strong> {freshText}
                  </figcaption>
                </figure>
                <figure className="tired">
                  <Petal index={i + 1} />
                  <svg viewBox="0 0 60 60" aria-hidden="true">
                    {tired}
                  </svg>
                  <figcaption>
                    <strong>Tired.</strong> {tiredText}
                  </figcaption>
                </figure>
              </div>
            </li>
          ))}
        </ul>
      </section>
      {parts.map(({ id, title, items }) => (
        <section key={id} className="advice" aria-labelledby={id}>
          <h2 id={id}>{title}</h2>
          <ul>
            {items.map((item) => (
              <li key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
