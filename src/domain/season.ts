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

const SOUTHERN_ZONES =
  /^(Australia|Antarctica)\/|^Pacific\/(Auckland|Chatham|Fiji|Noumea|Tongatapu|Apia|Port_Moresby)|^America\/(Sao_Paulo|Bahia|Recife|Argentina|Buenos_Aires|Santiago|Montevideo|Asuncion|La_Paz|Lima)|^Africa\/(Johannesburg|Harare|Maputo|Windhoek|Gaborone|Lusaka|Maseru|Mbabane)|^Indian\/(Mauritius|Reunion|Antananarivo)/;

/** A first guess from the computer's own clock setting. The player can switch it. */
export const hemisphereOf = (timeZone: string): Hemisphere => (SOUTHERN_ZONES.test(timeZone) ? 'south' : 'north');
