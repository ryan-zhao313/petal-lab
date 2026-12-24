/** Paper and ribbon for a hand-tied bouquet. */
export const wraps = [
  { id: 'brown-bag', name: 'Brown paper bag', hex: '#c69c6d' },
  { id: 'tissue', name: 'White tissue', hex: '#f4f1ee' },
  { id: 'blush', name: 'Blush paper', hex: '#efc4c6' },
  { id: 'forest', name: 'Forest paper', hex: '#3f6a55' },
  { id: 'midnight', name: 'Midnight paper', hex: '#39406f' },
] as const;

export const ribbons = [
  { id: 'berry', name: 'Berry ribbon', hex: '#b23a63' },
  { id: 'red', name: 'Red ribbon', hex: '#c0303a' },
  { id: 'gold', name: 'Gold ribbon', hex: '#d3a63f' },
  { id: 'cream', name: 'Cream ribbon', hex: '#eee3cd' },
  { id: 'sage', name: 'Sage ribbon', hex: '#7f9f86' },
  { id: 'twine', name: 'Garden twine', hex: '#a98358' },
] as const;

export const findWrap = (id: string | undefined) => wraps.find((wrap) => wrap.id === id);
export const findRibbon = (id: string | undefined) => ribbons.find((ribbon) => ribbon.id === id) ?? ribbons[0];
