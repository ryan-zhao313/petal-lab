import { arrangeDome, BY_HAND } from '../../domain/arrange';
import { beginnerLean } from '../../domain/placement';
import type { Bouquet, ScorePart } from '../../domain/types';
import { PART_NAMES } from '../builder/ScorePanel';
import { BouquetDrawing } from '../drawing/BouquetDrawing';
import { wallsFor } from '../drawing/walls';
import { ColorWheel } from './ColorWheel';

const IDEA_HEIGHT_CM = 54;
/** Tall enough for the stems that were never cut. */
const UNCUT_HEIGHT_CM = 74;

const PINK_MIX = ['rose', 'rose', 'rose', 'carnation', 'carnation', 'waxflower', 'waxflower', 'carnation', 'ruscus', 'ruscus', 'silver-dollar-eucalyptus'];
const good = arrangeDome('classic-cylinder', PINK_MIX, BY_HAND);
const spiral = arrangeDome(null, PINK_MIX, BY_HAND);

const changeEach = (bouquet: Bouquet, change: (stem: Bouquet['stems'][number], index: number) => object): Bouquet => ({
  ...bouquet,
  stems: bouquet.stems.map((stem, index) => ({ ...stem, ...change(stem, index) })),
});

interface Idea {
  part: ScorePart;
  rule: string;
  why: string;
  before: { bouquet: Bouquet; caption: string };
  after: { bouquet: Bouquet; caption: string };
}

const ideas: readonly Idea[] = [
  {
    part: 'proportion',
    rule: 'Above the rim, flowers stand about one and a half times the height of the vase.',
    why: 'A 20 cm vase suits flowers that rise about 30 cm above it. Hold the stem beside the vase before you cut. Cut long first, because you can always trim again.',
    before: { bouquet: changeEach(good, ({ cutLengthCm }) => ({ cutLengthCm: Math.min(cutLengthCm + 17, 58) })), caption: 'Straight from the shop' },
    after: { bouquet: good, caption: 'Cut to suit the vase' },
  },
  {
    part: 'balance',
    rule: 'Mix big flowers, medium ones, small ones and leaves.',
    why: 'When a bouquet looks dull, one kind is usually missing. A dozen roses looks richer with two stems of leaves than with two more roses.',
    before: { bouquet: arrangeDome('classic-cylinder', Array<string>(9).fill('rose')), caption: 'Only roses' },
    after: { bouquet: good, caption: 'Four kinds of stem' },
  },
  {
    part: 'color',
    rule: 'Pick one plan for color and stay with it.',
    why: 'One color, neighbors on the wheel, two opposites, or three spaced evenly. White and green go with everything, so if two colors clash, swap one for white.',
    before: {
      bouquet: arrangeDome('classic-cylinder', ['gerbera', 'tulip', 'anemone', 'alstroemeria', 'snapdragon', 'statice', 'goldenrod', 'daffodil', 'ruscus', 'ruscus', 'olive']),
      caption: 'One of everything',
    },
    after: {
      bouquet: arrangeDome('classic-cylinder', ['gerbera', 'ranunculus', 'ranunculus', 'goldenrod', 'goldenrod', 'gerbera', 'ranunculus', 'ruscus', 'olive', 'olive', 'ranunculus']),
      caption: 'Neighbors: orange, peach and gold',
    },
  },
  {
    part: 'silhouette',
    rule: 'Squint. The outline should be even, with no holes.',
    why: 'Left and right should feel equally heavy, but they do not have to match. One large bloom can balance three small ones.',
    before: { bouquet: changeEach(good, ({ tiltDeg, rimX }) => ({ tiltDeg: Math.abs(tiltDeg), rimX: Math.abs(rimX) })), caption: 'Everything leans one way' },
    after: { bouquet: good, caption: 'Fanned out evenly' },
  },
  {
    part: 'spiral',
    rule: 'Every stem leans the same way as the one before it.',
    why: 'Lay each new stem at the same slant and turn the bunch a little each time. A true spiral stands up on its own. One crossed stem locks the bunch.',
    before: { bouquet: changeEach(spiral, ({ tiltDeg }) => ({ lean: beginnerLean(tiltDeg) })), caption: 'Crossed stems' },
    after: { bouquet: spiral, caption: 'A full spiral, ready to stand' },
  },
];

/** Both pictures of a pair share one wall, so only the flowers differ. */
const walls = wallsFor(ideas.map(({ before, after }) => ({ ...after.bouquet, stems: [...before.bouquet.stems, ...after.bouquet.stems] })));

export function IdeasTopic() {
  return (
    <>
      {ideas.map(({ part, rule, why, before, after }, i) => (
        <section key={part} className="idea">
          <div>
            <h2>{PART_NAMES[part]}</h2>
            <p className="idea-rule">{rule}</p>
            <p>{why}</p>
          </div>
          <div className="idea-pictures">
            {[before, after].map(({ bouquet, caption }) => (
              <figure key={caption}>
                <div className="wall" style={{ background: walls[i] }}>
                  <BouquetDrawing bouquet={bouquet} heightCm={part === 'proportion' ? UNCUT_HEIGHT_CM : IDEA_HEIGHT_CM} />
                </div>
                <figcaption>{caption}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      ))}
      <ColorWheel />
    </>
  );
}
