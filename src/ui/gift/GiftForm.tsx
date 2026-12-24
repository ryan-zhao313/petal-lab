import { useState } from 'react';
import { encodeGift, MAX_NAME_LENGTH, MAX_NOTE_LENGTH } from '../../domain/gift';
import type { Bouquet } from '../../domain/types';

type CopyState = 'idle' | 'copied' | 'failed';

export function GiftForm({ bouquet }: { bouquet: Bouquet }) {
  const [isOpen, setIsOpen] = useState(false);
  const [to, setTo] = useState('');
  const [from, setFrom] = useState('');
  const [note, setNote] = useState('');
  const [copy, setCopy] = useState<{ link: string; state: CopyState }>({ link: '', state: 'idle' });

  if (bouquet.stems.length === 0) return null;
  if (!isOpen) {
    return (
      <div className="gift-open">
        <button type="button" className="button primary" onClick={() => setIsOpen(true)}>
          Send as a gift
        </button>
        <a className="button" href={`#/recipe/${encodeGift({ bouquet, to: '', from: '', note: '' })}`}>
          Get the recipe
        </a>
      </div>
    );
  }

  const hash = `#g=${encodeGift({ bouquet, to: to.trim(), from: from.trim(), note: note.trim() })}`;
  const link = `${window.location.origin}${window.location.pathname}${hash}`;
  // An edit after copying makes a new link, so the old "copied" message no longer applies.
  const copyState = copy.link === link ? copy.state : 'idle';

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link);
      setCopy({ link, state: 'copied' });
    } catch {
      setCopy({ link, state: 'failed' });
    }
  }

  return (
    <form
      className="gift-form"
      onSubmit={(event) => {
        event.preventDefault();
        void copyLink();
      }}
    >
      <h2>Send as a gift</h2>
      <label>
        To
        <input value={to} maxLength={MAX_NAME_LENGTH} autoComplete="off" autoFocus onChange={({ target }) => setTo(target.value)} />
      </label>
      <label>
        From
        <input value={from} maxLength={MAX_NAME_LENGTH} autoComplete="off" onChange={({ target }) => setFrom(target.value)} />
      </label>
      <label>
        Note
        <textarea value={note} maxLength={MAX_NOTE_LENGTH} rows={3} onChange={({ target }) => setNote(target.value)} />
      </label>
      <p className="gift-privacy">The note travels inside the link, so anyone who has the link can read it.</p>
      <div className="gift-actions">
        <button type="submit" className="button primary">
          Copy link
        </button>
        <a className="button quiet" href={hash} target="_blank" rel="noreferrer">
          Preview
        </a>
      </div>
      <p role="status">{copyState === 'copied' && 'Link copied. Paste it in a message.'}</p>
      {copyState === 'failed' && (
        <label>
          Your browser blocked copying. Copy it from here:
          <input readOnly value={link} onFocus={({ target }) => target.select()} />
        </label>
      )}
    </form>
  );
}
