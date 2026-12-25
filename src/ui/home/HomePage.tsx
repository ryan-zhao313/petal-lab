import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { arrangeDome, BY_HAND } from '../../domain/arrange';
import { designs } from '../../domain/designs';
import { bouquetLink } from '../../domain/gift';
import { FallingLeaf, Leaf } from '../basics/stepParts';
import { findStem } from '../builder/builderReducer';
import { BouquetDrawing } from '../drawing/BouquetDrawing';
import { HeadPicture } from '../drawing/HeadPicture';
import { useVisitState } from '../visit';

/** The flower this page is drawn on. Its stem runs down into the vase, so it counts as the first one there. */
const THE_STEM = 'peony';

const IDEAS = ['white-linen', 'market-gold', 'blue-hour', 'three-stems'].flatMap((id) => designs.filter((design) => design.id === id));

const FLOWERS = ['garden-rose', 'sunflower', 'hydrangea', 'gerbera', 'anemone', 'dahlia'];

/** Where added flowers stand, as x, y and width in percent of the scene, in the order they fill up. */
const SPOTS = [
  [-11, 25, 15],
  [11, 23, 15],
  [1, 9, 16],
  [-19, 40, 12],
  [19, 39, 12],
] as const;

export function HomePage() {
  return (
    <div className="home">
      <div className="home-stem" aria-hidden="true" />
      <section className="home-start">
        <svg className="home-neck" viewBox="0 0 120 235" aria-hidden="true">
          <path d="M116.5 0C68.5 108 6.5 110 6.5 235" />
          <path d="M113.6 0C65.6 108 3.6 110 3.6 235" />
        </svg>
        <HeadPicture id={THE_STEM} className="home-bloom" />
        <div>
          <h1>Start with one stem</h1>
          <p>Follow it down and you will know how to make a bouquet.</p>
          <a className="button primary" href="#/bar">
            Make a bouquet
          </a>
        </div>
      </section>
      <section className="home-ideas" aria-labelledby="home-ideas">
        <div className="home-words">
          <h2 id="home-ideas">Ideas grow off it</h2>
          <p>Open one and change it.</p>
          <a className="button" href="#/designs">
            See every design
          </a>
        </div>
        {IDEAS.map(({ id, name, bouquet }) => (
          <a key={id} className="home-idea" href={bouquetLink('remix', bouquet)}>
            <BouquetDrawing bouquet={bouquet} heightCm={50} />
            <BigLeaf />
            <strong>{name}</strong>
          </a>
        ))}
      </section>
      <section className="home-strip" aria-labelledby="home-strip">
        <div className="home-words">
          <h2 id="home-strip">Strip the bottom</h2>
          <p>Hold the stem beside the vase and see where the rim sits.</p>
        </div>
        <div className="home-below">
          <StrippedLeaves />
          <p>Pull off every leaf below that line. Leaves rot under water.</p>
          <a className="button" href="#/basics/hands">
            See how to cut and tie
          </a>
        </div>
      </section>
      <FillTheVase />
    </div>
  );
}

const isAdded = (value: unknown): value is string[] =>
  Array.isArray(value) && value.length <= SPOTS.length && value.every((id) => FLOWERS.includes(id as string));

function FillTheVase() {
  const [added, setAdded] = useVisitState<readonly string[]>('added', () => [], isAdded);
  const isFull = added.length === SPOTS.length;
  return (
    <section className="home-vase" aria-labelledby="home-vase">
      <div className="home-words">
        <h2 id="home-vase">Then fill the vase</h2>
        <p role="status">
          {added.length === 0
            ? 'Tap a flower to add it.'
            : isFull
              ? 'That is a bouquet. Now lean and trim each stem.'
              : `${added.length + 1} stems in. Keep going.`}
        </p>
        {added.length > 0 && (
          <p className="head-actions">
            <a className="button primary" href={bouquetLink('remix', arrangeDome('classic-cylinder', [THE_STEM, ...added], BY_HAND))}>
              Keep arranging
            </a>
            <button type="button" className="button" onClick={() => setAdded(added.slice(0, -1))}>
              Take one out
            </button>
          </p>
        )}
      </div>
      <div className="home-scene">
        <svg className="home-stalks" viewBox="-50 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {added.map((_, i) => {
            const [x, y] = SPOTS[i]!;
            return <path key={i} d={`M${x} ${y}Q${x * 0.7} 56 ${-x * 0.3} 90`} />;
          })}
        </svg>
        <div className="home-glass" aria-hidden="true" />
        {added.map((id, i) => {
          const [x, y, width] = SPOTS[i]!;
          return (
            <span key={i} className="home-added" style={{ '--x': x, '--y': y, '--w': width } as CSSProperties}>
              <HeadPicture id={id} />
            </span>
          );
        })}
      </div>
      <ul className="home-flowers">
        {FLOWERS.map((id) => (
          <li key={id}>
            <button type="button" disabled={isFull} onClick={() => setAdded([...added, id])}>
              <HeadPicture id={id} />
              {findStem(id)!.name}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Broad enough to stand a bouquet on. It grows from its left end. */
const BigLeaf = () => (
  <svg className="big-leaf" viewBox="0 0 300 100" aria-hidden="true">
    <path d="M0 62C40 26 120 6 210 18C252 24 284 36 300 50C270 78 190 100 110 92C60 88 24 78 0 62Z" />
  </svg>
);

/** The rim of the vase is at 0. The leaves below it come off when they are in view, and grow back when they are not. */
function StrippedLeaves() {
  const ref = useRef<SVGSVGElement>(null);
  const [isSeen, setIsSeen] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setIsSeen(entry!.isIntersecting), { rootMargin: '0px 0px -45% 0px' });
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);
  return (
    <svg ref={ref} className="home-leaves" data-seen={isSeen} viewBox="0 0 9 20" aria-hidden="true">
      <Leaf x={0} y={-13} />
      <Leaf x={0} y={-6.5} />
      {[6, 10, 14, 18].map((y, i) => (
        <FallingLeaf key={y} x={0} y={y} side={i % 2 ? -1 : 1} order={i} drop={21 - y / 2} drift={5 + i} rest={35} />
      ))}
    </svg>
  );
}
