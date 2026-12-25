import { useContext } from 'react';
import { createPortal } from 'react-dom';
import { BarEnd } from './barEnd';
import { supportUrl } from './support';

/** Stands at the right end of the top bar. */
export function SupportButton() {
  const barEnd = useContext(BarEnd);
  return (
    barEnd &&
    createPortal(
      <a className="button" href={supportUrl} target="_blank" rel="noreferrer">
        Support me
      </a>,
      barEnd,
    )
  );
}
