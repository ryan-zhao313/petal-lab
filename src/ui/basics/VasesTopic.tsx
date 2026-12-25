import { useState } from 'react';
import { arrangeDome, BY_HAND } from '../../domain/arrange';
import { catalog } from '../../domain/catalog';
import { vaseAdvice } from '../../domain/vaseAdvice';
import { BouquetDrawing } from '../drawing/BouquetDrawing';
import { VasePortrait } from '../drawing/FinishPortraits';
import { Petal } from '../drawing/Petal';
import { wallForBouquet } from '../drawing/walls';
import { PictureGrid } from '../PictureGrid';

export function VasesTopic() {
  const [vaseId, setVaseId] = useState('classic-cylinder');
  const { name, heightCm, idealHeightRatio, maxStems } = catalog.vases.find(({ id }) => id === vaseId)!;
  const [low, high] = idealHeightRatio.map((ratio) => Math.round(ratio * heightCm));
  const { bestFor, tip, exampleStemIds } = vaseAdvice[vaseId]!;
  const bouquet = arrangeDome(vaseId, exampleStemIds, BY_HAND);
  return (
    <div className="flower-book">
      <div>
        <PictureGrid
          places={16}
          items={catalog.vases.filter(({ pins }) => !pins).map((vase) => ({
            key: vase.id,
            name: vase.name,
            portrait: <VasePortrait vase={vase} />,
            isChosen: vase.id === vaseId,
            onPick: () => setVaseId(vase.id),
          }))}
        />
      </div>
      <article className="flower-detail" aria-live="polite">
        <div className="on-petal">
          <Petal index={0} color={wallForBouquet(bouquet)} />
          <BouquetDrawing bouquet={bouquet} />
        </div>
        <h2>{name}</h2>
        <p>{bestFor}</p>
        <p>{tip}</p>
        <dl>
          <div>
            <dt>Height</dt>
            <dd>{heightCm} cm</dd>
          </div>
          <div>
            <dt>Flowers reach</dt>
            <dd>
              {low} to {high} cm above the rim
            </dd>
          </div>
          <div>
            <dt>Holds</dt>
            <dd>Up to {maxStems} stems</dd>
          </div>
        </dl>
      </article>
    </div>
  );
}
