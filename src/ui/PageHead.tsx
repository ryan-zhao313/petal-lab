import type { ReactNode } from 'react';
import { findStem } from './builder/builderReducer';
import { StemPortrait } from './drawing/StemPortrait';

interface Props {
  title: string;
  /** Sits above the title, for pages with their own menu. */
  menu?: ReactNode;
  /** Flowers that grow from the bottom edge of the band. Phones show only the first. */
  stemIds?: readonly string[];
  children?: ReactNode;
}

/** The colored band at the top of a page, in the color of its menu tab. */
export function PageHead({ title, menu, stemIds = [], children }: Props) {
  return (
    <div className="page-head">
      <div>
        {menu}
        <h1>{title}</h1>
        {children}
      </div>
      {stemIds.length > 0 && (
        <div className="page-head-stems">
          {stemIds.map((id) => (
            <StemPortrait key={id} stem={findStem(id)!} />
          ))}
        </div>
      )}
    </div>
  );
}
