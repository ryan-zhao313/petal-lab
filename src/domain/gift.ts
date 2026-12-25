import { catalog } from './catalog';
import { MAX_STEMS, parseBouquet } from './parseBouquet';
import { tiltStem } from './placement';
import { ROWS } from './rows';
import type { Bouquet, PlacedStem } from './types';

const VERSION = 1;
const MAX_LINK_LENGTH = 8000;
const MAX_NAME_LENGTH = 40;
const MAX_NOTE_LENGTH = 280;

export interface Gift {
  bouquet: Bouquet;
  to: string;
  from: string;
  note: string;
}

const LEANS = ['cw', 'ccw'] as const;

/**
 * Packs a gift as `[version, vaseId, stemIds, stems, to, from, note, wrapId?, ribbonId?]`, where each stem is
 * `[index into stemIds, tilt, length, lean?, row?]`, with null for no lean before a row. A stem id may carry a color, as in `rose:white`. The rim position is left out because it follows from the tilt.
 */
export function encodeGift({ bouquet, to, from, note }: Gift): string {
  const stemIds = [...new Set(bouquet.stems.map(withColor))];
  const stems = bouquet.stems.map((stem) => [
    stemIds.indexOf(withColor(stem)),
    stem.tiltDeg,
    stem.cutLengthCm,
    ...(stem.lean ? [LEANS.indexOf(stem.lean)] : stem.row ? [null] : []),
    ...(stem.row ? [ROWS.indexOf(stem.row)] : []),
  ]);
  const finish = bouquet.wrapId || bouquet.ribbonId ? [bouquet.wrapId ?? 0, bouquet.ribbonId ?? 0] : [];
  const json = JSON.stringify([VERSION, bouquet.vaseId, stemIds, stems, to, from, note, ...finish]);
  const binary = Array.from(new TextEncoder().encode(json), (byte) => String.fromCharCode(byte)).join('');
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
}

/** The address that opens a bouquet at the Bouquet bar, or as a list of what to buy. */
export const bouquetLink = (page: 'remix' | 'recipe', bouquet: Bouquet) => `#/${page}/${encodeGift({ bouquet, to: '', from: '', note: '' })}`;

/** Links can be edited by anyone, so every part is checked. Returns null when anything is wrong. */
export function decodeGift(link: string): Gift | null {
  if (link.length > MAX_LINK_LENGTH) return null;
  let data: unknown;
  try {
    const binary = atob(link.replaceAll('-', '+').replaceAll('_', '/'));
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    data = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  } catch {
    return null;
  }
  if (!Array.isArray(data)) return null;

  const [version, vaseId, stemIds, packedStems, to, from, note, wrapId, ribbonId] = data as unknown[];
  if (version !== VERSION || !Array.isArray(stemIds) || !Array.isArray(packedStems)) return null;
  if (packedStems.length === 0 || packedStems.length > MAX_STEMS) return null;
  if (!isText(to, MAX_NAME_LENGTH) || !isText(from, MAX_NAME_LENGTH) || !isText(note, MAX_NOTE_LENGTH)) return null;

  const vase = catalog.vases.find(({ id }) => id === vaseId) ?? null;
  const stems = packedStems.map((packed: unknown) => {
    if (!Array.isArray(packed)) return null;
    const [index, tiltDeg, cutLengthCm, lean, row] = packed as unknown[];
    const packedId: unknown = stemIds[index as number];
    if (typeof tiltDeg !== 'number' || typeof packedId !== 'string') return null;
    const [stemId, colorId] = packedId.split(':');
    const placed = {
      stemId,
      ...(colorId !== undefined && { colorId }),
      tiltDeg,
      cutLengthCm,
      ...(lean !== undefined && lean !== null && { lean: LEANS[lean as number] ?? 'unknown' }),
      ...(row !== undefined && { row: ROWS[row as number] ?? 'unknown' }),
    } as PlacedStem;
    return { ...placed, rimX: tiltStem(placed, tiltDeg, vase).rimX };
  });

  const bouquet = parseBouquet({ vaseId, stems, wrapId: wrapId || undefined, ribbonId: ribbonId || undefined }, catalog);
  return bouquet && { bouquet, to, from, note };
}

const withColor = ({ stemId, colorId }: PlacedStem) => (colorId ? `${stemId}:${colorId}` : stemId);

const isText = (value: unknown, maxLength: number): value is string => typeof value === 'string' && value.length <= maxLength;
