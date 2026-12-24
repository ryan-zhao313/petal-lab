import type { ReactNode } from 'react';

const LEAF = '#74b87a';

/** Small cut-paper pictures for the menus, in the flowers' own colors. */
const PICTURES = {
  vase: (
    <>
      <path d="M12 14V8M12 12.5c-3 0-4-1.5-4.5-3.5 3 0 4.5 1 4.5 3.5" fill={LEAF} stroke={LEAF} strokeWidth="1.2" />
      <path d="M12 1a2.5 2.5 0 0 1 2.5 2.2A2.5 2.5 0 0 1 16 7.2 2.5 2.5 0 0 1 12.8 9.8h-1.6A2.5 2.5 0 0 1 8 7.2a2.5 2.5 0 0 1 1.5-4A2.5 2.5 0 0 1 12 1Z" fill="#ee7f9b" />
      <circle cx="12" cy="5.8" r="1.9" fill="#ffd257" />
      <path d="M7 13.5h10L15.5 23h-7Z" fill="#6fb3d2" />
    </>
  ),
  book: (
    <>
      <path d="M2 5c4-1.5 7-1 10 1v15c-3-2-6-2.5-10-1Z" fill="#e59a1f" />
      <path d="M22 5c-4-1.5-7-1-10 1v15c3-2 6-2.5 10-1Z" fill="#ffd257" />
      <path d="M18.5 9c-3 0-4 2-4 5 3 0 4-2 4-5Z" fill={LEAF} />
    </>
  ),
  basket: (
    <>
      <circle cx="7.5" cy="8" r="3.4" fill="#ee7f9b" />
      <circle cx="16.5" cy="8" r="3.4" fill="#8f7fd6" />
      <circle cx="12" cy="5.5" r="3.6" fill="#ffc53a" />
      <path d="M3.5 12h17L18 22.5H6Z" fill="#b97e45" />
      <path d="M2 10h20v3.5H2Z" fill="#d79f62" />
    </>
  ),
  frame: (
    <>
      <path d="M3 2h18v20H3Z" fill="#8f73c4" />
      <path d="M5.5 4.5h13v15h-13Z" fill="#fffdf8" />
      <path d="M12 19.5V11M12 17.5c2.5 0 4-1.2 4-3-2.5 0-4 1-4 3" fill={LEAF} stroke={LEAF} strokeWidth="1.2" />
      <circle cx="12" cy="9.5" r="3.3" fill="#ee7f9b" />
    </>
  ),
  tulip: (
    <>
      <path d="M11.2 10h1.6v13h-1.6Z" fill={LEAF} />
      <path d="M12 23c-5-1-7-5-7-9 4 1.5 7 5 7 9ZM12 23c5-1 7-5 7-9-4 1.5-7 5-7 9Z" fill={LEAF} />
      <path d="M6.5 2.5 9.5 5 12 1.5 14.5 5l3-2.5c1 5.5-1 9.5-5.5 9.5S5.5 8 6.5 2.5Z" fill="#f28a4b" />
    </>
  ),
  snips: (
    <>
      <path d="M5.5 1.5 16 16l-3 1.5Z" fill="#8fa3ad" />
      <path d="M18.5 1.5 8 16l3 1.5Z" fill="#b5c5cc" />
      <circle cx="7.5" cy="18.8" r="2.8" fill="none" stroke="#3f8a56" strokeWidth="2.2" />
      <circle cx="16.5" cy="18.8" r="2.8" fill="none" stroke="#3f8a56" strokeWidth="2.2" />
    </>
  ),
  bow: (
    <>
      <path d="M11 11 6.5 22l3.5-1 2 1.5 2-1.5 3.5 1L13 11Z" fill="#97325a" />
      <path d="M12 10C8 3 3 3 2 6s1 9 10 6ZM12 10c4-7 9-7 10-4s-1 9-10 6Z" fill="#c2456f" />
      <circle cx="12" cy="10.8" r="2.3" fill="#e07a9d" />
    </>
  ),
  bulb: (
    <>
      <path d="M12 1.5a7.5 7.5 0 0 0-4 13.8V18h8v-2.7a7.5 7.5 0 0 0-4-13.8Z" fill="#ffc53a" />
      <path d="M8.5 18.5h7V21l-2 2h-3l-2-2Z" fill="#8fa3ad" />
    </>
  ),
  drop: (
    <>
      <path d="M12 1.5c5 6.5 7.5 10 7.5 13.5a7.5 7.5 0 0 1-15 0C4.5 11.5 7 8 12 1.5Z" fill="#5fa9cf" />
      <path d="M8 15a4 4 0 0 0 3 4" fill="none" stroke="#dff0f7" strokeWidth="1.6" />
    </>
  ),
  jug: (
    <>
      <path d="M17 8.5c5 0 5 8-.5 8" fill="none" stroke="#2f7a66" strokeWidth="2" />
      <path d="M6 2.5h11.5L16 8c2 3 2 9-.5 14h-8C5 17 5 11 7 8Z" fill="#4aa68a" />
    </>
  ),
  painting: (
    <>
      <path d="M2.5 2.5h19v19h-19Z" fill="#c98a3c" />
      <path d="M5.5 5.5h13v13h-13Z" fill="#fff6e2" />
      <path d="M11.4 11h1.2v5h-1.2Z" fill="#74b87a" />
      <circle cx="12" cy="9.8" r="2.7" fill="#ee7f9b" />
      <path d="M9.5 14h5l-.7 4.5h-3.6Z" fill="#5fa9cf" />
    </>
  ),
  branch: (
    <>
      <path d="M12 18C11 12 8 9 4 6M10.5 11.5C11 8 13 5 17 3" fill="none" stroke="#94713f" strokeWidth="1.5" />
      <circle cx="4.5" cy="6" r="2.5" fill="#f3a3bb" />
      <circle cx="17.5" cy="3.6" r="2.5" fill="#ee7f9b" />
      <circle cx="11" cy="8.5" r="2" fill="#f3a3bb" />
      <path d="M3 17h18l-2 5H5Z" fill="#48606c" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type PaperIconName = keyof typeof PICTURES;

export const PaperIcon = ({ name }: { name: PaperIconName }) => (
  <svg className="paper-icon" viewBox="0 0 24 24" aria-hidden="true">
    {PICTURES[name]}
  </svg>
);
