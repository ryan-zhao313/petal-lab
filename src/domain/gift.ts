import { catalog } from './catalog';
import { MAX_STEMS, parseBouquet } from './parseBouquet';
import { tiltStem } from './placement';
import type { Bouquet, PlacedStem } from './types';

const VERSION = 1;
const MAX_LINK_LENGTH = 8000;
export const MAX_NAME_LENGTH = 40;
export const MAX_NOTE_LENGTH = 280;

export interface Gift {
  bouquet: Bouquet;
  to: string;
  from: string;
  note: string;
}

const LEANS = ['cw', 'ccw'] as const;

/**
 * Packs a gift as `[version, vaseId, stemIds, stems, to, from, note]`, where each stem is
 * `[index into stemIds, tilt, length, lean?]`. The rim position is left out because it follows from the tilt.
 */
export function encodeGift({ bouquet, to, from, note }: Gift): string {
  const stemIds = [...new Set(bouquet.stems.map(({ stemId }) => stemId))];
  const stems = bouquet.stems.map(({ stemId, tiltDeg, cutLengthCm, lean }) => [
    stemIds.indexOf(stemId),
    tiltDeg,
    cutLengthCm,
    ...(lean ? [LEANS.indexOf(lean)] : []),
  ]);
  const json = JSON.stringify([VERSION, bouquet.vaseId, stemIds, stems, to, from, note]);
  const binary = Array.from(new TextEncoder().encode(json), (byte) => String.fromCharCode(byte)).join('');
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
}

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

  const [version, vaseId, stemIds, packedStems, to, from, note] = data as unknown[];
  if (version !== VERSION || !Array.isArray(stemIds) || !Array.isArray(packedStems)) return null;
  if (packedStems.length === 0 || packedStems.length > MAX_STEMS) return null;
  if (!isText(to, MAX_NAME_LENGTH) || !isText(from, MAX_NAME_LENGTH) || !isText(note, MAX_NOTE_LENGTH)) return null;

  const vase = catalog.vases.find(({ id }) => id === vaseId) ?? null;
  const stems = packedStems.map((packed: unknown) => {
    if (!Array.isArray(packed)) return null;
    const [index, tiltDeg, cutLengthCm, lean] = packed as unknown[];
    if (typeof tiltDeg !== 'number') return null;
    const placed = {
      stemId: stemIds[index as number] as unknown,
      tiltDeg,
      cutLengthCm,
      ...(lean !== undefined && { lean: LEANS[lean as number] ?? 'unknown' }),
    } as PlacedStem;
    return { ...placed, rimX: tiltStem(placed, tiltDeg, vase).rimX };
  });

  const bouquet = parseBouquet({ vaseId, stems }, catalog);
  return bouquet && { bouquet, to, from, note };
}

const isText = (value: unknown, maxLength: number): value is string =>
  typeof value === 'string' && value.length <= maxLength;
