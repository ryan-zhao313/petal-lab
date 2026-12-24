import { useState } from 'react';
import { catalog } from '../../domain/catalog';
import { flowerFacts } from '../../domain/flowerFacts';
import { flowerGuide } from '../../domain/flowerGuide';
import { openingTips } from '../../domain/openingTips';
import type { StemAsset } from '../../domain/types';
import { Chips } from '../Chips';
import { Bloom, Leaves, Stalk } from '../drawing/Bloom';
import { stalkGapCm } from '../drawing/branchShapes';
import { StemPortrait } from '../drawing/StemPortrait';
import { VaseBack, VaseFront } from '../drawing/Vase';
import { Hint } from '../Hint';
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
        <div className="head-actions">
          <a className="button primary" href="#/basics/fresh">
            Keep flowers fresh
          </a>
          <a className="button" href="#/basics/open">
            Help a bud open
          </a>
        </div>
      </PageHead>
      <div className="flower-book">
        <div>
          <Chips label="Kind" options={stemGroups} value={groupId} onChange={openGroup} />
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
      <figcaption>Next to a mug</figcaption>
    </figure>
  );
}

const toRange = ([low, high]: readonly [number, number]) => (low === high ? `${low}` : `${low} to ${high}`);

function FlowerDetail({ stem }: { stem: StemAsset }) {
  const guide = flowerGuide[stem.id]!;
  const facts = flowerFacts[stem.id];
  return (
    <article className="flower-detail" aria-live="polite">
      <div className="flower-stage">
        <StemPortrait stem={stem} />
        <SizePicture stem={stem} />
      </div>
      <h2>{stem.name}</h2>
      <p>{guide.care}</p>
      {openingTips[stem.id] && <Hint key={`hint ${stem.id}`} label="How do I open it?" text={openingTips[stem.id]!} />}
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
        <div>
          <dt>
            <Icon name="paw" /> Pets
          </dt>
          <dd>{guide.petWarning ?? (facts?.isPetSafe ? 'Listed as non-toxic to cats and dogs.' : 'Not checked here. Ask your vet before you bring it home.')}</dd>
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
    </article>
  );
}
