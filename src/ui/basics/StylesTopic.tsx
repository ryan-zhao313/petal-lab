import { arrangeDome } from '../../domain/arrange';
import { designs } from '../../domain/designs';
import { encodeGift } from '../../domain/gift';
import type { Bouquet } from '../../domain/types';
import { BouquetDrawing } from '../drawing/BouquetDrawing';

interface FlowerStyle {
  name: string;
  idea: string;
  tryIt: string;
  bouquet: Bouquet;
  /** Where "Try it" goes. Left out to open the pictured bouquet. */
  link?: { href: string; label: string };
  source: { name: string; url: string };
}

const fromDesign = (id: string) => designs.find((design) => design.id === id)!.bouquet;

const styles: readonly FlowerStyle[] = [
  {
    name: 'Round and full',
    idea: 'A soft ball of flowers with no gaps. It looks good from every side, so it suits a table.',
    tryIt: 'Turn the bouquet as you build. No side should look like the back.',
    bouquet: fromDesign('first-dates'),
    source: { name: 'National Garden Clubs', url: 'https://gardenclub.org/flower-show-school-curricula' },
  },
  {
    name: 'Line and mass',
    idea: 'Tall stems draw a shape in the air. Round flowers gather low down and give it weight.',
    tryIt: 'Place the tall stems first and stop to look. Then fill in only at the bottom.',
    bouquet: fromDesign('garden-spires'),
    source: { name: 'National Garden Clubs', url: 'https://gardenclub.org/flower-show-school-curricula' },
  },
  {
    name: 'Loose garden',
    idea: 'Constance Spry made this famous with hedgerow flowers, grasses and even kale. Stems lean, heights differ and a few flowers wander off.',
    tryIt: 'Let one stem fall outside the shape on purpose.',
    bouquet: fromDesign('cottage-gate'),
    source: { name: 'The Art Newspaper, on Constance Spry', url: 'https://www.theartnewspaper.com/2021/05/11/how-flower-arranging-became-an-art-form-thanks-to-constance-sprys-unique-view-of-the-natural-world' },
  },
  {
    name: 'Dutch painting',
    idea: 'Many kinds of flower, all rich and all different. The painters cheated: their flowers bloom in different seasons, and the real vase would have fallen over.',
    tryIt: 'Use lots of kinds, but keep to warm colors so they belong together.',
    bouquet: fromDesign('old-master'),
    source: { name: 'Rijksmuseum', url: 'https://www.rijksmuseum.nl/en/collection/SK-A-799' },
  },
  {
    name: 'Tea-room flowers',
    idea: 'Flowers for a Japanese tea room are few, in season and set as they grew. A bud is better than a full bloom.',
    tryIt: 'Use one flower and one leaf. Take out anything you would not miss.',
    bouquet: arrangeDome('bottle', ['camellia', 'aspidistra']),
    link: { href: '#/lessons/three-stems-only', label: 'Start with three stems' },
    source: { name: 'the Ueda tea school', url: 'https://uedasokochanoyu.com/resources/some-notes/chabana' },
  },
];

export function StylesTopic() {
  return (
    <>
      {styles.map(({ name, idea, tryIt, bouquet, link, source }) => (
        <section className="idea" key={name}>
          <div className="style-picture">
            <BouquetDrawing bouquet={bouquet} />
          </div>
          <div>
            <h2>{name}</h2>
            <p>{idea}</p>
            <p>
              <strong>Try it.</strong> {tryIt}
            </p>
            <p>
              <a className="button" href={link?.href ?? `#/remix/${encodeGift({ bouquet, to: '', from: '', note: '' })}`}>
                {link?.label ?? 'Open this bouquet'}
              </a>
            </p>
            <p className="row-note">
              Source:{' '}
              <a href={source.url} target="_blank" rel="noreferrer">
                {source.name}
              </a>
              .
            </p>
          </div>
        </section>
      ))}
    </>
  );
}
