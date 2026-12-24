import { useContext, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { BarEnd } from './barEnd';
import { findStem } from './builder/builderReducer';
import { StemPortrait } from './drawing/StemPortrait';
import { Icon } from './Icon';
import { supportUrl } from './support';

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
  const barEnd = useContext(BarEnd);
  return (
    <div className="page-head">
      {barEnd &&
        supportUrl &&
        createPortal(
          <a className="button support" href={supportUrl} target="_blank" rel="noreferrer">
            <Icon name="heart" />
            Support me
          </a>,
          barEnd,
        )}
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
