import { useState } from 'react';
import { catalog } from '../../domain/catalog';
import { isInSeason, type Hemisphere } from '../../domain/season';
import { STEM_ROLES, type PlacedStem, type StemRole } from '../../domain/types';
import { StemPortrait } from '../drawing/StemPortrait';

export const ROLE_NAMES: Record<StemRole, string> = {
  focal: 'Focal',
  secondary: 'Secondary',
  filler: 'Filler',
  greenery: 'Greenery',
};

export const ROLE_HINTS: Record<StemRole, string> = {
  focal: 'The stars',
  secondary: 'Support the stars',
  filler: 'Soft and airy',
  greenery: 'The frame',
};

/** How many of each stem the player has. Leave out for an endless supply. */
export type Stock = Readonly<Record<string, number>>;

interface Props {
  stemIds?: readonly string[];
  stock?: Stock;
  used: readonly PlacedStem[];
  isFull: boolean;
  onAdd: (stemId: string) => void;
  canFilterBySeason?: boolean;
}

export function StemTray({ stemIds, stock, used, isFull, onAdd, canFilterBySeason = false }: Props) {
  const [season, setSeason] = useState<Hemisphere | 'all'>('all');
  const available = catalog.stems
    .filter(({ id }) => (stock ? id in stock : !stemIds || stemIds.includes(id)))
    .filter(({ id }) => season === 'all' || isInSeason(id, new Date().getMonth() + 1, season));

  return (
    <section className="tray" aria-label="Stems to add">
      {canFilterBySeason && (
        <label className="season-picker">
          Show
          <select value={season} onChange={({ target }) => setSeason(target.value as Hemisphere | 'all')}>
            <option value="all">All flowers</option>
            <option value="north">In season now, north</option>
            <option value="south">In season now, south</option>
          </select>
        </label>
      )}
      <div className="tray-groups">
        {STEM_ROLES.map((role) => {
          const stems = available.filter((stem) => stem.role === role);
          if (stems.length === 0) return null;
          return (
            <div key={role} className="tray-group">
              <h2>
                {ROLE_NAMES[role]} <span>{ROLE_HINTS[role]}</span>
              </h2>
              <ul>
                {stems.map((stem) => {
                  const left = stock && (stock[stem.id] ?? 0) - used.filter(({ stemId }) => stemId === stem.id).length;
                  return (
                    <li key={stem.id}>
                      <button type="button" className="tray-stem" disabled={isFull || left === 0} onClick={() => onAdd(stem.id)}>
                        <StemPortrait stem={stem} />
                        <span>{stem.name}</span>{' '}
                        {left !== undefined && <span className="tray-count">{left} left</span>}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
