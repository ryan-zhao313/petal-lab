import { decodeGift } from '../../domain/gift';
import { BouquetDrawing } from '../drawing/BouquetDrawing';

export function GiftPage({ link }: { link: string }) {
  const gift = decodeGift(link);

  if (!gift) {
    return (
      <div className="page">
        <h1>This gift link doesn't work</h1>
        <p className="lead">Part of it may be missing. Ask the sender to copy it again.</p>
        <a className="button primary" href="#/">
          Build your own
        </a>
      </div>
    );
  }

  const { bouquet, to, from, note } = gift;
  return (
    <article className="gift">
      <BouquetDrawing bouquet={bouquet} className="gift-bouquet" />
      <div className="gift-card">
        <h1>{to ? `For ${to}` : 'A bouquet for you'}</h1>
        {note && <p className="gift-note">{note}</p>}
        {from && <p>From {from}</p>}
        <div className="gift-actions">
          <a className="button primary" href="#/">
            Build your own
          </a>
          <a className="button" href={`#/remix/${link}`}>
            Rearrange this one
          </a>
        </div>
      </div>
    </article>
  );
}
