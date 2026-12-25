import { useRef } from 'react';
import { catalog } from '../../domain/catalog';
import { flowerFacts } from '../../domain/flowerFacts';
import { flowerGuide } from '../../domain/flowerGuide';
import { openingTips } from '../../domain/openingTips';
import type { StemAsset } from '../../domain/types';
import { Chips } from '../Chips';
import { Bloom, Leaves, Stalk } from '../drawing/Bloom';
import { stalkGapCm } from '../drawing/branchShapes';
import { paperColor } from '../drawing/mixColor';
import { StemPortrait } from '../drawing/StemPortrait';
import { VaseBack, VaseFront } from '../drawing/Vase';
import { vaseHex } from '../drawing/vaseShapes';
import { wallFor } from '../drawing/walls';
import { Hint } from '../Hint';
import { PageHead } from '../PageHead';
import { PictureGrid } from '../PictureGrid';
import { stemGroups } from '../stemGroups';
import { useVisitState } from '../visit';

const mug = catalog.vases.find(({ id }) => id === 'mug')!;

const isGroup = (value: unknown): value is string => stemGroups.some(({ id }) => id === value);
const isFlower = (value: unknown): value is string => catalog.stems.some(({ id }) => id === value);

export function FlowersPage() {
  const [groupId, setGroupId] = useVisitState('group', () => 'big', isGroup);
  const [stemId, setStemId] = useVisitState('flower', () => 'peony', isFlower);
  const group = stemGroups.find(({ id }) => id === groupId)!;
  const stems = catalog.stems.filter(group.holds);
  const chosen = catalog.stems.find(({ id }) => id === stemId)!;
  const detail = useRef<HTMLDivElement>(null);

  function pick(id: string) {
    setStemId(id);
    // On a phone the answer is under the grid, so bring it into view.
    if (detail.current!.getBoundingClientRect().top > window.innerHeight / 2) detail.current!.scrollIntoView();
  }

  function openGroup(id: string) {
    setGroupId(id);
    setStemId(catalog.stems.find(stemGroups.find((item) => item.id === id)!.holds)!.id);
  }

  return (
    <div className="page flowers-page" style={{ background: wallFor([paperColor(chosen.colorHex), vaseHex(mug)!]) }}>
      <PageHead title="Flowers" />
      <Chips label="Kind" options={stemGroups} value={groupId} onChange={openGroup} />
      <PictureGrid
        key={groupId}
        places={16}
        items={stems.map((stem) => ({
          key: stem.id,
          name: stem.name,
          portrait: <StemPortrait stem={stem} />,
          isChosen: stem.id === stemId,
          onPick: () => pick(stem.id),
        }))}
      />
      <div ref={detail}>
        <FlowerDetail stem={chosen} />
      </div>
    </div>
  );
}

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
      <StemPortrait key={stem.id} stem={stem} />
      <div>
        <h2>{stem.name}</h2>
        <p>{guide.care}</p>
        {openingTips[stem.id] && <Hint key={`hint ${stem.id}`} label="How do I open it?" text={openingTips[stem.id]!} />}
        <dl>
          <div>
            <dt>In season</dt>
            <dd>{guide.season}</dd>
          </div>
          <div>
            <dt>Lasts</dt>
            <dd>{toRange(guide.vaseLifeDays)} days</dd>
          </div>
          <div>
            <dt>Size</dt>
            <dd>{facts?.acrossCm ? toRange(facts.acrossCm) : `About ${stem.headDiameterCm}`} cm across</dd>
          </div>
          <div>
            <dt>Pets</dt>
            <dd>
              {guide.petWarning ?? (facts?.isPetSafe ? 'Listed as non-toxic to cats and dogs.' : 'Not checked here. Ask your vet before you bring it home.')}
            </dd>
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
        <p className="head-actions">
          <a className="button" href="#/basics/fresh">
            Keep flowers fresh
          </a>
          <a className="button" href="#/basics/open">
            Help a bud open
          </a>
        </p>
      </div>
      <SizePicture stem={stem} />
    </article>
  );
}
