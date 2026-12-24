import { useState } from 'react';
import { catalog } from '../../domain/catalog';
import { flowerFacts, sources } from '../../domain/flowerFacts';
import { flowerGuide } from '../../domain/flowerGuide';
import type { StemAsset } from '../../domain/types';
import { Chips } from '../Chips';
import { Bloom, Leaves, Stalk } from '../drawing/Bloom';
import { stalkGapCm } from '../drawing/branchShapes';
import { StemPortrait } from '../drawing/StemPortrait';
import { VaseBack, VaseFront } from '../drawing/Vase';
import { Icon } from '../Icon';
import { PageHead } from '../PageHead';
import { PictureGrid } from '../PictureGrid';
import { stemGroups } from '../stemGroups';

export function FlowersPage() {
  const [groupId, setGroupId] = useState('big');
  const [stemId, setStemId] = useState('peony');
  const group = stemGroups.find(({ id }) => id === groupId)!;
  const stems = catalog.stems.filter(group.holds);

  function openGroup(id: string) {
    setGroupId(id);
    setStemId(catalog.stems.find(stemGroups.find((item) => item.id === id)!.holds)!.id);
  }

  return (
    <div className="page wide">
      <PageHead title="Flowers" stemIds={['dahlia', 'delphinium', 'daffodil']}>
        <p className="lead">Pick one to get to know it.</p>
        <a className="button" href="#/basics/fresh">
          Keep flowers fresh
        </a>
      </PageHead>
      <div className="flower-browser">
        <div className="shelf-panel">
          <Chips label="Kind" options={stemGroups} value={groupId} onChange={openGroup} />
          <p className="shelf-hint">{group.hint}</p>
          <PictureGrid
            key={groupId}
            items={stems.map((stem) => ({
              key: stem.id,
              name: stem.name,
              portrait: <StemPortrait stem={stem} />,
              isChosen: stem.id === stemId,
              onPick: () => setStemId(stem.id),
            }))}
          />
        </div>
        <FlowerDetail stem={catalog.stems.find(({ id }) => id === stemId)!} />
      </div>
    </div>
  );
}

const mug = catalog.vases.find(({ id }) => id === 'mug')!;

/** The flower beside a mug, both at true size, because the picture above is zoomed in. */
function SizePicture({ stem }: { stem: StemAsset }) {
  const reach = Math.max(stem.headDiameterCm * (stem.headCount > 1 ? 1.5 : 0.6), 5);
  const top = Math.min(-16, mug.heightCm - 24 - reach);
  return (
    <figure className="size-picture">
      <svg viewBox={`-10 ${top} 44 ${mug.heightCm + 1 - top}`} role="img" aria-label={`${stem.name} next to a mug ${mug.heightCm} cm tall`}>
        <VaseBack vase={mug} />
        <VaseFront vase={mug} />
        <Stalk stem={stem} d={`M22 ${stalkGapCm(stem.id) + mug.heightCm - 24}V${mug.heightCm}`} width={stem.stemDiameterMm / 10} />
        <g transform={`translate(22 ${mug.heightCm - 24})`}>
          <Leaves stem={stem} clearCm={20} />
          <Bloom stem={stem} clearCm={20} />
        </g>
      </svg>
      <figcaption>Size next to a mug</figcaption>
    </figure>
  );
}

const toRange = ([low, high]: readonly [number, number]) => (low === high ? `${low}` : `${low} to ${high}`);

function FlowerDetail({ stem }: { stem: StemAsset }) {
  const guide = flowerGuide[stem.id]!;
  const facts = flowerFacts[stem.id];
  const source = facts?.sizeSource && sources[facts.sizeSource];
  return (
    <article className="flower-detail" aria-live="polite">
      <StemPortrait stem={stem} />
      <div className="flower-intro">
        <div>
          <h2>{stem.name}</h2>
          <p>{guide.care}</p>
        </div>
        <SizePicture stem={stem} />
      </div>
      <dl>
        <div>
          <dt>
            <Icon name="season" /> In season
          </dt>
          <dd>{guide.season}</dd>
        </div>
        <div>
          <dt>
            <Icon name="clock" /> Lasts
          </dt>
          <dd>{toRange(guide.vaseLifeDays)} days</dd>
        </div>
        <div>
          <dt>
            <Icon name="length" /> Size
          </dt>
          <dd>{facts?.acrossCm ? toRange(facts.acrossCm) : `About ${stem.headDiameterCm}`} cm across</dd>
        </div>
        {facts?.meaning && (
          <div>
            <dt>
              <Icon name="heart" /> Meaning
            </dt>
            <dd>{facts.meaning}</dd>
          </div>
        )}
        <div>
          <dt>
            <Icon name="paw" /> Pets
          </dt>
          <dd>{guide.petWarning ?? (facts?.isPetSafe ? 'Listed as non-toxic to cats and dogs by the ASPCA.' : 'Not checked here. Ask your vet before you bring it home.')}</dd>
        </div>
      </dl>
      {facts?.kinds && (
        <details key={stem.id}>
          <summary>{facts.kinds.length} kinds to look for</summary>
          <ul>
            {facts.kinds.map(({ name, acrossCm, text }) => (
              <li key={name}>
                <strong>{name}</strong>
                {acrossCm && `, ${toRange(acrossCm)} cm`}. {text}
              </li>
            ))}
          </ul>
        </details>
      )}
      {source && (
        <p className="row-note">
          Sizes from{' '}
          <a href={source.url} target="_blank" rel="noreferrer">
            {source.name}
          </a>
        </p>
      )}
    </article>
  );
}
