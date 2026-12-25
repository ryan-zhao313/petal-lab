import { useState } from 'react';
import { catalog } from '../../domain/catalog';
import { findRibbon, ribbons, wraps } from '../../domain/finish';
import { hemisphereOf, isInSeason, type Hemisphere } from '../../domain/season';
import type { Bouquet, StemAsset } from '../../domain/types';
import { BowPortrait, HandTiedPortrait, PaperPortrait, VasePortrait } from '../drawing/FinishPortraits';
import { StemPortrait } from '../drawing/StemPortrait';
import { vaseHex } from '../drawing/vaseShapes';
import { Chips } from '../Chips';
import { Icon } from '../Icon';
import { NARROW, useMedia } from '../useMedia';
import { PictureGrid, type PictureItem } from '../PictureGrid';
import { stemGroups } from '../stemGroups';
import { findVase, stemLimit, type BuilderAction } from './builderReducer';

const stemPortrait = (stemId: string) => <StemPortrait stem={catalog.stems.find(({ id }) => id === stemId)!} />;

/** What the bar sells, in the order you use it. Each section opens on its first shelf. */
const sections = [
  {
    id: 'flowers',
    name: 'Flowers',
    portrait: stemPortrait('peony'),
    shelves: [
      { id: 'big', name: 'Big' },
      { id: 'medium', name: 'Medium' },
      { id: 'small', name: 'Small' },
    ],
  },
  {
    id: 'leaves',
    name: 'Leaves',
    portrait: stemPortrait('ruscus'),
    shelves: [
      { id: 'leaves', name: 'Leafy stems' },
      { id: 'branches', name: 'Branches' },
    ],
  },
  {
    id: 'vases',
    name: 'Vases',
    portrait: <VasePortrait vase={catalog.vases.find(({ id }) => id === 'pitcher')!} />,
    shelves: [
      { id: 'glass', name: 'Clear glass' },
      { id: 'pots', name: 'Pots and jugs' },
    ],
  },
  {
    id: 'wrap',
    name: 'Wrap',
    portrait: <BowPortrait ribbon={ribbons[0]} />,
    shelves: [
      { id: 'paper', name: 'Paper' },
      { id: 'bows', name: 'Bows' },
    ],
  },
] as const;

interface Props {
  bouquet: Bouquet;
  dispatch: (action: BuilderAction) => void;
}

export function Shelf({ bouquet, dispatch }: Props) {
  const [shelfId, setShelfId] = useState<string>(findVase(bouquet.vaseId)?.pins ? 'branches' : 'big');
  const [isSeasonal, setIsSeasonal] = useState(false);
  const [hemisphere, setHemisphere] = useState<Hemisphere>(() => hemisphereOf(Intl.DateTimeFormat().resolvedOptions().timeZone));
  const isNarrow = useMedia(NARROW);
  const places = isNarrow ? 8 : 9;
  const today = new Date();
  const section = sections.find(({ shelves }) => shelves.some(({ id }) => id === shelfId))!;

  const isFull = bouquet.stems.length >= stemLimit(bouquet.vaseId);
  const stemGroup = stemGroups.find(({ id }) => id === shelfId);
  const { hint, items } = stemGroup ? { hint: stemGroup.hint, items: stemItems(stemGroup.holds) } : otherShelf();

  function stemItems(holds: (stem: StemAsset) => boolean): PictureItem[] {
    return catalog.stems
      .filter((stem) => holds(stem) && (!isSeasonal || isInSeason(stem.id, today.getMonth() + 1, hemisphere)))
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

  function vaseItems(isGlass: boolean): PictureItem[] {
    return catalog.vases
      .filter((vase) => (vaseHex(vase) === null) === isGlass)
      .map((vase) => ({
        key: vase.id,
        name: vase.name,
        portrait: <VasePortrait vase={vase} />,
        note: bouquet.stems.length > vase.maxStems ? `holds ${vase.maxStems}` : undefined,
        isChosen: bouquet.vaseId === vase.id,
        isDisabled: bouquet.stems.length > vase.maxStems,
        onPick: () => dispatch({ type: 'setVase', vaseId: vase.id }),
      }));
  }

  function otherShelf(): { hint: string; items: PictureItem[] } {
    const { vaseId, wrapId, ribbonId } = bouquet;
    const isHandTied = vaseId === null;
    const ribbon = findRibbon(ribbonId);
    const wrapHint = isHandTied ? 'Mix any paper with any bow' : 'Picking one lifts the flowers out of the vase';
    switch (shelfId) {
      case 'glass':
        return {
          hint: 'All drawn to the same scale',
          items: [
            {
              key: 'none',
              name: 'No vase',
              portrait: <HandTiedPortrait />,
              isChosen: isHandTied,
              isDisabled: false,
              onPick: () => dispatch({ type: 'setVase', vaseId: null }),
            },
            ...vaseItems(true),
          ],
        };
      case 'pots':
        return { hint: 'All drawn to the same scale', items: vaseItems(false) };
      case 'paper':
        return {
          hint: wrapHint,
          items: [
            {
              key: 'none',
              name: 'No paper',
              portrait: <HandTiedPortrait />,
              isChosen: isHandTied && !wrapId,
              isDisabled: false,
              onPick: () => dispatch({ type: 'finish', ribbonId }),
            },
            ...wraps.map(({ id, name, hex }) => ({
              key: id,
              name,
              portrait: <PaperPortrait hex={hex} ribbon={ribbon} />,
              isChosen: isHandTied && wrapId === id,
              isDisabled: false,
              onPick: () => dispatch({ type: 'finish', wrapId: id, ribbonId }),
            })),
          ],
        };
      default:
        return {
          hint: wrapHint,
          items: ribbons.map((item) => ({
            key: item.id,
            name: item.name,
            portrait: <BowPortrait ribbon={item} />,
            isChosen: isHandTied && ribbon.id === item.id,
            isDisabled: false,
            onPick: () => dispatch({ type: 'finish', wrapId, ribbonId: item.id }),
          })),
        };
    }
  }

  return (
    <section className={`tray shelf ${section.id}`} aria-label="Things to add">
      <div className="shelf-tabs" role="group" aria-label="Sections">
        {sections.map(({ id, name, portrait, shelves }) => (
          <button key={id} type="button" aria-pressed={id === section.id} onClick={() => setShelfId(shelves[0].id)}>
            {portrait}
            <span>{name}</span>
          </button>
        ))}
      </div>
      <div className="shelf-panel">
        <div className="shelf-head">
          <Chips label={`Kinds of ${section.name.toLowerCase()}`} options={section.shelves} value={shelfId} onChange={setShelfId} />
          {stemGroup && !isNarrow && (
            <button type="button" className="season-button" aria-pressed={isSeasonal} onClick={() => setIsSeasonal(!isSeasonal)}>
              <Icon name={isSeasonal ? 'check' : 'season'} />
              In season only
            </button>
          )}
        </div>
        <p className={stemGroup && (isFull || isSeasonal) ? 'shelf-hint' : 'shelf-hint quiet'}>{shownHint()}</p>
        <PictureGrid key={`${shelfId} ${isSeasonal} ${hemisphere} ${places}`} items={items} places={places} />
      </div>
    </section>
  );

  function shownHint() {
    if (stemGroup && isFull) return 'This vase is full. Pick a bigger one, or take a stem out.';
    if (!stemGroup || !isSeasonal) return hint;
    const [here, there] = hemisphere === 'north' ? (['north', 'south'] as const) : (['south', 'north'] as const);
    return (
      <>
        {today.toLocaleDateString('en-US', { month: 'long' })}, {here} of the equator.{' '}
        <button type="button" className="button" onClick={() => setHemisphere(there)}>
          Switch to {there}
        </button>
      </>
    );
  }
}
