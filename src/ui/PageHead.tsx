import type { ReactNode } from 'react';

interface Props {
  title: string;
  children?: ReactNode;
}

export const PageHead = ({ title, children }: Props) => (
  <div className="page-head">
    <h1>{title}</h1>
    {children}
  </div>
);
