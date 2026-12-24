import { flowerGuide } from './flowerGuide';

export type Hemisphere = 'north' | 'south';

/** `month` runs from 1 for January to 12 for December. */
export function isInSeason(stemId: string, month: number, hemisphere: Hemisphere): boolean {
  const season = flowerGuide[stemId]?.northernMonths;
  if (!season) return true;
  const northernMonth = hemisphere === 'north' ? month : ((month + 5) % 12) + 1;
  const [first, last] = season;
  return first <= last ? northernMonth >= first && northernMonth <= last : northernMonth >= first || northernMonth <= last;
}
