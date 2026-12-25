import { decodeGift } from '../../domain/gift';
import { BouquetDrawing } from '../drawing/BouquetDrawing';
import { Petal } from '../drawing/Petal';
import { PageHead } from '../PageHead';

export function GiftPage({ link }: { link: string }) {
  const gift = decodeGift(link);

  if (!gift) {
    return (
      <div className="page">
        <PageHead title="This gift link doesn't work">
          <p className="lead">Part of it may be missing. Ask the sender to copy it again.</p>
        </PageHead>
        <p className="page-next">
          <a className="button primary" href="#/">
            Build your own
          </a>
        </p>
      </div>
    );
  }

  const { bouquet, to, from, note } = gift;
  return (
    <article className="gift">
      <div className="gift-flower rose">
        <Petal index={0} kind="slim" />
        <Petal index={1} kind="slim" />
        <Petal index={2} kind="slim" />
        <BouquetDrawing bouquet={bouquet} className="gift-bouquet" />
      </div>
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
