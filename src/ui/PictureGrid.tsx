import { useState, type ReactNode } from 'react';
import { Icon } from './Icon';

/** Every page has the same number of places, so the grid never changes size and never scrolls. */
const PLACES = 12;

export interface PictureItem {
  key: string;
  name: string;
  portrait: ReactNode;
  note?: string;
  /** Set for things you have one of, such as a vase. Leave out for things you add. */
  isChosen?: boolean;
  isDisabled?: boolean;
  onPick: () => void;
}

/** Give it a `key` that changes with the set of items, so it opens on the first page. */
export function PictureGrid({ items, children }: { items: readonly PictureItem[]; children?: ReactNode }) {
  const [page, setPage] = useState(0);
  const pageCount = Math.max(1, Math.ceil(items.length / PLACES));
  const shown = items.slice(page * PLACES, (page + 1) * PLACES);
  return (
    <>
      <ul className="places">
        {shown.map(({ key, name, portrait, note, isChosen, isDisabled, onPick }) => (
          <li key={key}>
            <button type="button" className="tray-stem" aria-pressed={isChosen} disabled={isDisabled} onClick={onPick}>
              {portrait}
              <span>{name}</span>
              {note && (
                <span className="place-note" aria-hidden="true">
                  {note}
                </span>
              )}
            </button>
          </li>
        ))}
        {Array.from({ length: PLACES - shown.length }, (_, i) => (
          <li key={i} aria-hidden="true" />
        ))}
      </ul>
      <div className="places-foot">
        {children}
        {pageCount > 1 && (
          <div className="pager">
            <button type="button" aria-label="Previous page" disabled={page === 0} onClick={() => setPage(page - 1)}>
              <Icon name="back" />
            </button>
            <span>
              {page + 1} of {pageCount}
            </span>
            <button type="button" aria-label="Next page" disabled={page === pageCount - 1} onClick={() => setPage(page + 1)}>
              <Icon name="next" />
            </button>
          </div>
        )}
      </div>
    </>
  );
}
