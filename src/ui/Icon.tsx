const PATHS = {
  undo: 'M4 9h10a5 5 0 0 1 0 10h-4M4 9l4-4M4 9l4 4',
  redo: 'M20 9H10a5 5 0 0 0 0 10h4M20 9l-4-4M20 9l-4 4',
  leanLeft: 'M16 20 8 5M8 5l-1 5M8 5l5 2',
  leanRight: 'M8 20l8-15M16 5l1 5M16 5l-5 2',
  shorter: 'M12 4v11M7 11l5 5 5-5M6 20h12',
  longer: 'M12 20V9M7 13l5-5 5 5M6 4h12',
  remove: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',
  flip: 'M5 8h13l-3-3M19 16H6l3 3',
  toBack: 'M4 4h10v10H4ZM17 10h3v10H10v-3',
  toFront: 'M10 10h10v10H10ZM7 14H4V4h10v3',
  back: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  close: 'M6 6l12 12M18 6L6 18',
  nudge: 'M5 12h14',
  bloom: 'M12 20v-6M12 14c-4 0-6-3-6-7 2 0 3.5.8 4.3 2C10.5 7 11 5 12 4c1 1 1.5 3 1.7 5 .8-1.2 2.3-2 4.3-2 0 4-2 7-6 7Z',
  heart: 'M12 20C5 15 3.5 12 3.5 9a4.3 4.3 0 0 1 8.5-1.5A4.3 4.3 0 0 1 20.5 9c0 3-1.5 6-8.5 11Z',
  clash: 'M12 5v9M12 18.5v.5',
  clock: 'M12 7v5l3 2M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17Z',
  paw: 'M12 12.5c-3 0-5 3-5 5 0 3 3 2 5 2s5 1 5-2c0-2-2-5-5-5ZM5 11v.01M9.5 6.5v.01M14.5 6.5v.01M19 11v.01',
  todo: 'M5.5 12h.01M12 12h.01M18.5 12h.01',
  check: 'M5 12l5 5 9-10',
  season: 'M12 21V11M12 14c-5 0-7-3-7-7 5 0 7 3 7 7M12 11c0-4 2-7 7-7 0 5-3 7-7 7',
  proportion: 'M12 4v16M8 8l4-4 4 4M8 16l4 4 4-4',
  balance: 'M9 9.5a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM20 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM17 17a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  color: 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11Z',
  silhouette: 'M4 17a8 8 0 0 1 16 0ZM9 17v3h6v-3',
  spiral: 'M12 12a2 2 0 1 1 2 2 4 4 0 1 1-4-4 6 6 0 1 1 6 6',
  length: 'M6 20V5M12 20V9M18 20v-7M4 20h16',
  angle: 'M5 20h14M5 20 15 5M11 20a6 6 0 0 0-2.7-5',
  rim: 'M4 9h16l-3 9H7ZM12 9V3',
  pins: 'M4 18h16M7 18V8M12 18V8M17 18V8',
} as const;

export function Icon({ name }: { name: keyof typeof PATHS }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
