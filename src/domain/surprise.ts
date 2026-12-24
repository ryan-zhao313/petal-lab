import { catalog } from './catalog';
import { findPassingBouquet } from './findPassingBouquet';
import { flowerGuide } from './flowerGuide';
import { isInSeason } from './season';
import { bunches, findBunch, stockFrom } from './store';
import type { Stock } from './types';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

type Twist = { kind: 'few' | 'many'; count: number } | { kind: 'every-bunch' } | { kind: 'season'; month: number };

export interface Surprise {
  id: string;
  vaseId: string;
  bunchIds: readonly string[];
  twist: Twist;
}

const PREFIX = 'surprise-';
const passScore = catalog.rubrics[0]!.passScore;
/** Very small vases hold too few stems for three bunches, and a pin holder has rules of its own. */
const vases = catalog.vases.filter(({ maxStems, pins }) => maxStems >= 9 && !pins);

export const newSurpriseId = () => PREFIX + Math.floor(Math.random() * 36 ** 5).toString(36);

/** The same id always deals the same set, so it survives a reload and can be shared. Null when the id is not one of ours. */
export function dealSurprise(id: string): Surprise | null {
  if (!id.startsWith(PREFIX) || !/^[a-z0-9]{1,5}$/.test(id.slice(PREFIX.length))) return null;
  const random = seededRandom(parseInt(id.slice(PREFIX.length), 36));
  const pick = <T,>(items: readonly T[]) => items[Math.floor(random() * items.length)]!;
  for (;;) {
    const vase = pick(vases);
    const bunchIds: string[] = [];
    while (bunchIds.length < 3) {
      const { id: bunchId } = pick(bunches);
      if (!bunchIds.includes(bunchId)) bunchIds.push(bunchId);
    }
    const twist: Twist = pick([
      () => ({ kind: 'few' as const, count: pick([7, 8, 9]) }),
      () => ({ kind: 'many' as const, count: Math.min(vase.maxStems - 2, 12) }),
      () => ({ kind: 'every-bunch' as const }),
      () => ({ kind: 'season' as const, month: 1 + Math.floor(random() * 12) }),
    ])();
    const surprise = { id, vaseId: vase.id, bunchIds, twist };
    if (isWorthPlaying(surprise) && canPass(surprise)) return surprise;
  }
}

/** A season twist needs something to leave out. */
const isWorthPlaying = ({ twist, bunchIds }: Surprise) => twist.kind !== 'season' || Object.keys(stockFrom(bunchIds)).some((stemId) => !isInSeason(stemId, twist.month, 'north'));

function canPass({ vaseId, bunchIds, twist }: Surprise): boolean {
  const stock: Stock = Object.fromEntries(Object.entries(stockFrom(bunchIds)).filter(([stemId]) => twist.kind !== 'season' || isInSeason(stemId, twist.month, 'north')));
  const maxStems = twist.kind === 'few' ? twist.count : undefined;
  return findPassingBouquet(stock, vaseId, ({ total }, stemIds) => total >= passScore && twistProblem(twist, bunchIds, stemIds) === null, maxStems) !== null;
}

export function twistText(twist: Twist): { title: string; text: string } {
  switch (twist.kind) {
    case 'few':
      return { title: `Use ${twist.count} stems or fewer`, text: 'Give each one some room.' };
    case 'many':
      return { title: `Use at least ${twist.count} stems`, text: 'Make it generous.' };
    case 'every-bunch':
      return { title: 'Use something from every bunch', text: 'Find a way to make them all get along.' };
    case 'season':
      return { title: `It is ${MONTHS[twist.month - 1]} in New York`, text: 'Use only what is in season there. Leaves count too.' };
  }
}

/** What still breaks the twist, in words, or null when it is met. */
export function twistProblem(twist: Twist, bunchIds: readonly string[], stemIds: readonly string[]): string | null {
  switch (twist.kind) {
    case 'few':
      return stemIds.length > twist.count ? `${stemIds.length - twist.count} too many for this twist.` : null;
    case 'many':
      return stemIds.length < twist.count ? `${twist.count - stemIds.length} more to go.` : null;
    case 'every-bunch': {
      const unused = bunchIds.map((id) => findBunch(id)!).find(({ contents }) => !contents.some(({ stemId }) => stemIds.includes(stemId)));
      return unused ? `Nothing from ${unused.name} yet.` : null;
    }
    case 'season': {
      const early = stemIds.find((stemId) => !isInSeason(stemId, twist.month, 'north'));
      if (!early) return null;
      const { name } = catalog.stems.find(({ id }) => id === early)!;
      return `${name} is out of season. Its time is ${flowerGuide[early]!.season.toLowerCase()}.`;
    }
  }
}

/** Mulberry32, a small well-known generator. Math.random cannot be given a seed. */
function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}
