import { arrangeDome } from '../../domain/arrange';
import { catalog } from '../../domain/catalog';
import { handSkills, vaseAdvice } from '../../domain/handSkills';
import type { Bouquet } from '../../domain/types';
import { BouquetDrawing } from '../drawing/BouquetDrawing';
import { ColorWheel } from './ColorWheel';
import { PART_NAMES } from '../builder/ScorePanel';
import type { ScorePart } from '../../domain/types';

const PINK_MIX = ['rose', 'rose', 'rose', 'carnation', 'carnation', 'waxflower', 'waxflower', 'carnation', 'ruscus', 'ruscus', 'silver-dollar-eucalyptus'];
const good = arrangeDome('classic-cylinder', PINK_MIX);

const changeEach = (bouquet: Bouquet, change: (stem: Bouquet['stems'][number], index: number) => object): Bouquet => ({
  ...bouquet,
  stems: bouquet.stems.map((stem, index) => ({ ...stem, ...change(stem, index) })),
});

interface Idea {
  part: ScorePart;
  rule: string;
  paragraphs: readonly string[];
  before: { bouquet: Bouquet; caption: string };
  after: { bouquet: Bouquet; caption: string };
}

const ideas: readonly Idea[] = [
  {
    part: 'proportion',
    rule: 'Flowers stand about one and a half times the height of the vase.',
    paragraphs: [
      'Shop stems are cut long so they fit any vase. Left that way, the bouquet looks top-heavy and can tip over.',
      'Hold a stem beside the vase before you cut. Measure one vase, then half a vase more above the rim. Cut long first, because you can always trim again.',
    ],
    before: { bouquet: changeEach(good, ({ cutLengthCm }) => ({ cutLengthCm: Math.min(cutLengthCm + 17, 58) })), caption: 'Straight from the shop' },
    after: { bouquet: good, caption: 'Cut to suit the vase' },
  },
  {
    part: 'balance',
    rule: 'Every stem has a job: star, support, filler or frame.',
    paragraphs: [
      'Focal flowers catch the eye. Secondary flowers repeat their color in a smaller size. Filler softens the gaps, and greenery gives the whole thing an edge.',
      'When a bouquet looks dull, a job is usually missing. A dozen roses looks richer with two stems of leaves than with two more roses.',
    ],
    before: { bouquet: arrangeDome('classic-cylinder', Array<string>(9).fill('rose')), caption: 'Only stars' },
    after: { bouquet: good, caption: 'All four jobs filled' },
  },
  {
    part: 'color',
    rule: 'Pick one plan for color and stay with it.',
    paragraphs: [
      'Four plans always work. Use one color in several shades, neighbours on the color wheel, two opposites, or three colors spaced evenly.',
      'White, cream and green sit outside the wheel, so they go with everything. If two flowers argue, swap one of them for white.',
    ],
    before: {
      bouquet: arrangeDome('classic-cylinder', ['gerbera', 'tulip', 'anemone', 'alstroemeria', 'snapdragon', 'statice', 'goldenrod', 'daffodil', 'ruscus', 'ruscus', 'olive']),
      caption: 'One of everything',
    },
    after: {
      bouquet: arrangeDome('classic-cylinder', ['gerbera', 'ranunculus', 'ranunculus', 'goldenrod', 'goldenrod', 'gerbera', 'ranunculus', 'ruscus', 'olive', 'olive', 'ranunculus']),
      caption: 'Neighbours: orange, peach and gold',
    },
  },
  {
    part: 'silhouette',
    rule: 'Squint. The outline should be even, with no holes.',
    paragraphs: [
      'Left and right should feel equally heavy, but they do not have to match. One large bloom can balance three small ones.',
      'Work in odd numbers and turn the vase as you go. Most lopsided bouquets were made from one side only.',
    ],
    before: { bouquet: changeEach(good, ({ tiltDeg, rimX }) => ({ tiltDeg: Math.abs(tiltDeg), rimX: Math.abs(rimX) })), caption: 'Everything leans one way' },
    after: { bouquet: good, caption: 'Fanned out evenly' },
  },
  {
    part: 'spiral',
    rule: 'Every stem leans the same way as the one before it.',
    paragraphs: [
      'Florists hold the bunch in one hand and lay each new stem at the same slant, turning the bunch a little each time. The stems twist like a sheaf of wheat.',
      'A true spiral stands up on its own and slips into a vase without a struggle. One crossed stem locks the bunch and gets crushed by the ribbon.',
    ],
    before: { bouquet: arrangeDome(null, PINK_MIX.slice(0, 3)), caption: 'Too few stems to hold a spiral' },
    after: { bouquet: arrangeDome(null, PINK_MIX), caption: 'A full spiral, ready to stand' },
  },
];

const vaseGuide = catalog.vases.map(({ id, name, heightCm, idealHeightRatio: [low, high], maxStems }) => ({
  id,
  name,
  facts: `${heightCm} cm tall. Flowers reach ${Math.round(heightCm * low)} to ${Math.round(heightCm * high)} cm above the rim. Holds up to ${maxStems} stems.`,
  ...vaseAdvice[id]!,
  example: arrangeDome(id, vaseAdvice[id]!.exampleStemIds),
}));

export function BasicsPage() {
  return (
    <div className="page">
      <h1>Five ideas behind every good bouquet</h1>
      <p className="lead">These are the same five things PetalLab scores. They are rules of thumb. Learn them first, then break them on purpose.</p>
      {ideas.map(({ part, rule, paragraphs, before, after }) => (
        <section key={part} id={`idea-${part}`} className="idea">
          <div>
            <h2>{PART_NAMES[part]}</h2>
            <p className="idea-rule">{rule}</p>
            {paragraphs.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
          <div className="idea-pictures">
            {[before, after].map(({ bouquet, caption }) => (
              <figure key={caption}>
                <BouquetDrawing bouquet={bouquet} />
                <figcaption>{caption}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      ))}
      <ColorWheel />

      <section className="vase-guide" aria-labelledby="vases">
        <h2 id="vases">Choose the vase first</h2>
        <p className="lead">The vase decides how tall, how wide and how many. The same flowers need a different cut in each one.</p>
        <ul className="designs">
          {vaseGuide.map(({ id, name, facts, bestFor, tip, example }) => (
            <li key={id}>
              <BouquetDrawing bouquet={example} />
              <h3>{name}</h3>
              <p className="design-occasion">{facts}</p>
              <p>{bestFor}</p>
              <p>{tip}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="flower-group" aria-labelledby="hand-skills">
        <h2 id="hand-skills">Six things your hands should know</h2>
        <ul className="flower-tips">
          {handSkills.map(({ title, text }) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </section>

      <p className="puzzle-choices">
        <a className="button primary" href="#/lessons">
          Practise in a lesson
        </a>
        <a className="button" href="#/spot">
          Spot the problem
        </a>
      </p>
    </div>
  );
}
