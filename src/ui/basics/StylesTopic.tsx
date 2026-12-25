import { arrangeAt, arrangeDome } from '../../domain/arrange';
import { designs } from '../../domain/designs';
import { encodeGift } from '../../domain/gift';
import type { Bouquet } from '../../domain/types';
import { BouquetDrawing } from '../drawing/BouquetDrawing';
import { Petal } from '../drawing/Petal';
import { wallsFor } from '../drawing/walls';

interface FlowerStyle {
  name: string;
  idea: string;
  tryIt: string;
  bouquet: Bouquet;
}

const fromDesign = (id: string) => designs.find((design) => design.id === id)!.bouquet;

const styles: readonly FlowerStyle[] = [
  {
    name: 'Round and full',
    idea: 'A soft ball of flowers with no gaps. It looks good from every side, so it suits a table.',
    tryIt: 'Turn the bouquet as you build. No side should look like the back.',
    bouquet: arrangeAt('low-bowl', [
      ['ruscus', -12, 3], ['ruscus', 12, 3], ['salal', -7, 2], ['salal', 8, 2], ['salal', 0, 2], ['waxflower', -6, 14.5], ['waxflower', 6.5, 14.5],
      ['rose', -10.5, 5], ['rose', 10.5, 5.5], ['ranunculus:pink', -8, 10.5], ['ranunculus:pink', 8, 11],
      ['rose', -3, 13.5], ['ranunculus:pink', 3, 14], ['rose', 3.5, 8.5], ['ranunculus:pink', -3, 8], ['ranunculus:pink', -4.5, 3.5], ['rose', 1.5, 3.5], ['ranunculus:pink', 6.5, 3.5],
    ]),
  },
  {
    name: 'Line and mass',
    idea: 'Tall stems draw a shape in the air. Round flowers gather low down and give it weight.',
    tryIt: 'Place the tall stems first and stop to look. Then fill in only at the bottom.',
    bouquet: arrangeAt('pitcher', [
      ['delphinium', -2, 40], ['delphinium', 4, 33], ['delphinium', -8, 30],
      ['silver-dollar-eucalyptus', -13, 9], ['silver-dollar-eucalyptus', 14, 10],
      ['garden-rose', 7, 11], ['garden-rose', -5, 8.5], ['hydrangea:white', 3, 6],
    ]),
  },
  {
    name: 'Loose garden',
    idea: 'Constance Spry made this famous with flowers from the hedgerow. Stems lean, heights differ and a few flowers stick out.',
    tryIt: 'Let one stem fall outside the shape on purpose.',
    bouquet: arrangeAt('jam-jar', [
      ['olive', -14, 13], ['olive', 11, 20], ['cosmos', -7, 24], ['cosmos', 15, 12], ['astilbe', 5, 17],
      ['sweet-pea', -13, 7], ['garden-rose', -2, 13], ['cosmos:white', -11, 16], ['sweet-pea', 9, 8], ['cosmos:white', 2, 5],
    ]),
  },
  {
    name: 'Dutch painting',
    idea: 'Many kinds of flower, all rich and all different. The painters cheated: their flowers bloom in different seasons, and the real vase would have fallen over.',
    tryIt: 'Use lots of kinds, but keep to warm colors so they belong together.',
    bouquet: fromDesign('old-master'),
  },
  {
    name: 'Tea-room flowers',
    idea: 'Flowers for a Japanese tea room are few, in season and set as they grew.',
    tryIt: 'Use one flower and one leaf. Take out anything you would not miss.',
    bouquet: arrangeDome('bottle', ['camellia', 'aspidistra']),
  },
];

const walls = wallsFor(styles.map(({ bouquet }) => [bouquet]));

export function StylesTopic() {
  return (
    <ul className="styles">
      {styles.map(({ name, idea, tryIt, bouquet }, i) => (
        <li key={name}>
          <div className="on-petal">
            <Petal index={i} color={walls[i]} />
            <BouquetDrawing bouquet={bouquet} />
          </div>
          <h2>{name}</h2>
          <p>{idea}</p>
          <p>
            <strong>Try it.</strong> {tryIt}
          </p>
          <a className="button" href={`#/remix/${encodeGift({ bouquet, to: '', from: '', note: '' })}`}>
            Open this bouquet
          </a>
        </li>
      ))}
    </ul>
  );
}
