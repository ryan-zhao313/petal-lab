import { useState } from 'react';
import { catalog } from '../../domain/catalog';
import { findRibbon, ribbons, wraps } from '../../domain/finish';
import { isInSeason, type Hemisphere } from '../../domain/season';
import type { Bouquet, StemAsset } from '../../domain/types';
import { BowPortrait, HandTiedPortrait, PaperPortrait, VasePortrait } from '../drawing/FinishPortraits';
import { StemPortrait } from '../drawing/StemPortrait';
import { PictureGrid, type PictureItem } from '../PictureGrid';
import { Chips } from '../Chips';
import { stemGroups } from '../stemGroups';
import { findVase, stemLimit, type BuilderAction } from './builderReducer';

const seasons: { id: Hemisphere | 'all'; name: string }[] = [
  { id: 'all', name: 'All' },
  { id: 'north', name: 'North now' },
  { id: 'south', name: 'South now' },
];

interface Props {
  bouquet: Bouquet;
  dispatch: (action: BuilderAction) => void;
}

export function Shelf({ bouquet, dispatch }: Props) {
  const [shelfId, setShelfId] = useState(findVase(bouquet.vaseId)?.pins ? 'branches' : 'big');
  const [season, setSeason] = useState<Hemisphere | 'all'>('all');

  const isFull = bouquet.stems.length >= stemLimit(bouquet.vaseId);
  const stemGroup = stemGroups.find(({ id }) => id === shelfId);
  const { hint, items } = stemGroup ? { hint: stemGroup.hint, items: stemItems(stemGroup.holds) } : otherShelf();

  function stemItems(holds: (stem: StemAsset) => boolean): PictureItem[] {
    return catalog.stems
      .filter((stem) => holds(stem) && (season === 'all' || isInSeason(stem.id, new Date().getMonth() + 1, season)))
      .map((stem) => {
        const used = bouquet.stems.filter(({ stemId }) => stemId === stem.id).length;
        return {
          key: stem.id,
          name: stem.name,
          portrait: <StemPortrait stem={stem} />,
          note: used > 0 ? `×${used}` : undefined,
          isDisabled: isFull,
          onPick: () => dispatch({ type: 'add', stemId: stem.id }),
        };
      });
  }

  function otherShelf(): { hint: string; items: PictureItem[] } {
    const { vaseId, wrapId, ribbonId } = bouquet;
    const isHandTied = vaseId === null;
    switch (shelfId) {
      case 'vases':
        return {
          hint: 'Drawn to scale, so you can compare sizes',
          items: [
            { key: 'none', name: 'No vase', portrait: <HandTiedPortrait />, isChosen: isHandTied, isDisabled: false, onPick: () => dispatch({ type: 'setVase', vaseId: null }) },
            ...catalog.vases.map((vase) => ({
              key: vase.id,
              name: vase.name,
              portrait: <VasePortrait vase={vase} />,
              note: bouquet.stems.length > vase.maxStems ? `holds ${vase.maxStems}` : undefined,
              isChosen: vaseId === vase.id,
              isDisabled: bouquet.stems.length > vase.maxStems,
              onPick: () => dispatch({ type: 'setVase', vaseId: vase.id }),
            })),
          ],
        };
      default: {
        const ribbon = findRibbon(ribbonId);
        return {
          hint: isHandTied ? 'Pick a paper and a bow' : 'Picking one lifts the flowers out of the vase',
          items: [
            { key: 'none', name: 'No paper', portrait: <HandTiedPortrait />, isChosen: isHandTied && !wrapId, isDisabled: false, onPick: () => dispatch({ type: 'finish', ribbonId }) },
            ...wraps.map(({ id, name, hex }) => ({
              key: id,
              name,
              portrait: <PaperPortrait hex={hex} ribbon={ribbon} />,
              isChosen: isHandTied && wrapId === id,
              isDisabled: false,
              onPick: () => dispatch({ type: 'finish', wrapId: id, ribbonId }),
            })),
            ...ribbons.map((item) => ({
              key: `bow-${item.id}`,
              name: item.name,
              portrait: <BowPortrait ribbon={item} />,
              isChosen: isHandTied && ribbon.id === item.id,
              isDisabled: false,
              onPick: () => dispatch({ type: 'finish', wrapId, ribbonId: item.id }),
            })),
          ],
        };
      }
    }
  }

  const tabs = [
    ...stemGroups.map(({ id, name, portraitId }) => ({ id, name, portrait: <StemPortrait stem={catalog.stems.find((stem) => stem.id === portraitId)!} /> })),
    { id: 'vases', name: 'Vases', portrait: <VasePortrait vase={catalog.vases.find(({ id }) => id === 'pitcher')!} /> },
    { id: 'wrap', name: 'Wrap', portrait: <BowPortrait ribbon={ribbons[0]} /> },
  ];

  return (
    <section className="tray shelf" aria-label="Things to add">
      <div className="shelf-tabs" role="group" aria-label="Shelves">
        {tabs.map(({ id, name, portrait }) => (
          <button key={id} type="button" aria-pressed={id === shelfId} onClick={() => setShelfId(id)}>
            {portrait}
            {name}
          </button>
        ))}
      </div>
      <p className="shelf-hint">{stemGroup && isFull ? 'This vase is full. Pick a bigger one, or take a stem out.' : hint}</p>
      <PictureGrid key={`${shelfId} ${season}`} items={items}>
        {stemGroup && <Chips label="In season" options={seasons} value={season} onChange={setSeason} />}
      </PictureGrid>
    </section>
  );
}
