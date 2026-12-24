import { catalog } from '../../domain/catalog';
import { decodeGift } from '../../domain/gift';
import { Builder } from '../builder/Builder';
import { GiftPage } from './GiftPage';

/** Opens a shared bouquet on its own bench, so it never replaces the player's own bouquet. */
export function RemixPage({ link }: { link: string }) {
  const gift = decodeGift(link);
  if (!gift) return <GiftPage link={link} />;
  return (
    <>
      <h1 className="visually-hidden">Rearrange a bouquet</h1>
      <Builder key={link} slot="remix" rubric={catalog.rubrics[0]!} start={gift.bouquet} isResumed={false} hasShelf canChangeColor />
    </>
  );
}
