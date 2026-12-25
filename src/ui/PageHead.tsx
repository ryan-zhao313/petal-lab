import type { ReactNode } from 'react';
import { SupportButton } from './SupportButton';

interface Props {
  title: string;
  children?: ReactNode;
}

export const PageHead = ({ title, children }: Props) => (
  <div className="page-head">
    <SupportButton />
    <h1>{title}</h1>
    {children}
  </div>
);
