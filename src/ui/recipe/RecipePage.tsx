import { useRef, useState } from 'react';
import { catalog } from '../../domain/catalog';
import { findRibbon, findWrap } from '../../domain/finish';
import { careSteps } from '../../domain/flowerGuide';
import { decodeGift } from '../../domain/gift';
import { cutListOf } from '../../domain/recipe';
import { BouquetDrawing } from '../drawing/BouquetDrawing';
import { GiftPage } from '../gift/GiftPage';
import { savePicture } from './savePicture';

export function RecipePage({ link }: { link: string }) {
  const pictureRef = useRef<HTMLDivElement>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const gift = decodeGift(link);
  if (!gift) return <GiftPage link={link} />;

  const { bouquet } = gift;
  const vase = catalog.vases.find(({ id }) => id === bouquet.vaseId);
  const [ribbon, wrap] = [findRibbon(bouquet.ribbonId).name, findWrap(bouquet.wrapId)?.name];
  const finish = wrap ? `${wrap} and ${ribbon.toLowerCase()}` : ribbon;

  async function save() {
    try {
      await savePicture(pictureRef.current!.querySelector('svg')!, 'petallab-bouquet.png');
      setHasFailed(false);
    } catch {
      setHasFailed(true);
    }
  }

  return (
    <article className="page recipe">
      <div ref={pictureRef}>
        <BouquetDrawing bouquet={bouquet} />
      </div>
      <div>
        <h1>Bouquet recipe</h1>
        <p className="lead">{vase ? `${vase.name}, ${vase.heightCm} cm tall` : `Tied by hand, no vase. ${finish}.`}</p>
        <table>
          <thead>
            <tr>
              <th scope="col">Buy</th>
              <th scope="col">Cut to</th>
            </tr>
          </thead>
          <tbody>
            {cutListOf(bouquet).map(({ name, cuts }) => (
              <tr key={name}>
                <th scope="row">
                  {name} × {cuts.reduce((sum, { count }) => sum + count, 0)}
                </th>
                <td>{cuts.map(({ lengthCm, count }) => (count > 1 ? `${lengthCm} cm (${count})` : `${lengthCm} cm`)).join(', ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <h2>Make it last</h2>
        <ol>
          {careSteps.slice(0, 3).map(({ title, text }) => (
            <li key={title}>
              <strong>{title}.</strong> {text}
            </li>
          ))}
        </ol>
        <div className="recipe-actions">
          <button type="button" className="button primary" onClick={() => window.print()}>
            Print
          </button>
          <button type="button" className="button" onClick={() => void save()}>
            Save as picture
          </button>
          <a className="button" href={`#/remix/${link}`}>
            Rearrange
          </a>
        </div>
        {hasFailed && (
          <p className="form-error" role="alert">
            The picture couldn't be saved in this browser. Take a screenshot instead.
          </p>
        )}
      </div>
    </article>
  );
}
