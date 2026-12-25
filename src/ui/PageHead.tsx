import { useContext, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { BarEnd } from './barEnd';
import { supportUrl } from './support';

interface Props {
  title: string;
  children?: ReactNode;
}

export function PageHead({ title, children }: Props) {
  const barEnd = useContext(BarEnd);
  return (
    <div className="page-head">
      {barEnd &&
        createPortal(
          <a className="button" href={supportUrl} target="_blank" rel="noreferrer">
            Support me
          </a>,
          barEnd,
        )}
      <h1>{title}</h1>
      {children}
    </div>
  );
}
