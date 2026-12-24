import { catalog } from '../../domain/catalog';
import { STEM_ROLES, type PlacedStem, type StemRole } from '../../domain/types';
import { StemPortrait } from '../drawing/StemPortrait';

export const ROLE_NAMES: Record<StemRole, string> = {
  focal: 'Big flowers',
  secondary: 'Medium flowers',
  filler: 'Small flowers',
  greenery: 'Leaves',
};

const ROLE_HINTS: Record<StemRole, string> = {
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
}

export function StemTray({ stemIds, stock, used, isFull, onAdd }: Props) {
  const available = catalog.stems.filter(({ id }) => (stock ? id in stock : !stemIds || stemIds.includes(id)));

  return (
    <section className="tray" aria-label="Stems to add">
      <div className="tray-groups">
        {STEM_ROLES.map((role) => {
          const stems = available.filter((stem) => stem.role === role);
          if (stems.length === 0) return null;
          return (
            <div key={role} className={`tray-group ${role}`}>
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
