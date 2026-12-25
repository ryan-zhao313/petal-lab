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
  nudge: 'M5 12h14',
  bloom: 'M12 20v-6M12 14c-4 0-6-3-6-7 2 0 3.5.8 4.3 2C10.5 7 11 5 12 4c1 1 1.5 3 1.7 5 .8-1.2 2.3-2 4.3-2 0 4-2 7-6 7Z',
  clash: 'M12 5v9M12 18.5v.5',
  todo: 'M5.5 12h.01M12 12h.01M18.5 12h.01',
  check: 'M5 12l5 5 9-10',
  season: 'M12 21V11M12 14c-5 0-7-3-7-7 5 0 7 3 7 7M12 11c0-4 2-7 7-7 0 5-3 7-7 7',
} as const;

export function Icon({ name }: { name: keyof typeof PATHS }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
