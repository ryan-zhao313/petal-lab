import { memo } from 'react';
import { catalog } from '../../domain/catalog';
import { Head } from './Bloom';

/** One flower head on its own, filling the picture at any size. */
export const HeadPicture = memo(({ id, className = '' }: { id: string; className?: string }) => (
  <svg className={`head-picture ${className}`} viewBox="-0.56 -0.56 1.12 1.12" aria-hidden="true">
    <Head stem={catalog.stems.find((stem) => stem.id === id)!} />
  </svg>
));
