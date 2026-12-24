import { useState, type FormEvent } from 'react';
import { PACK_PUBLIC_KEY, readUnlockCode, type Pack } from '../../domain/packs';
import { unlockPack } from '../savedIds';

interface Props {
  pack: Pack;
  publicKey?: JsonWebKey | null;
}

export function PackOffer({ pack, publicKey = PACK_PUBLIC_KEY }: Props) {
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!publicKey) return <p className="pack-soon">Coming soon. The free lessons are all open in the meantime.</p>;

  async function unlock(event: FormEvent, key: JsonWebKey) {
    event.preventDefault();
    const packId = await readUnlockCode(code, key);
    if (packId === pack.id) unlockPack(packId);
    else setError("That code doesn't open this pack. Check that you copied all of it.");
  }

  return (
    <div className="pack-offer">
      {pack.checkoutUrl && (
        <a className="button primary" href={pack.checkoutUrl}>
          Buy this pack
        </a>
      )}
      <form onSubmit={(event) => void unlock(event, publicKey)}>
        <label>
          Unlock code
          <input value={code} autoComplete="off" spellCheck={false} aria-describedby="code-error" onChange={({ target }) => setCode(target.value)} />
        </label>
        <button type="submit" className="button" disabled={code.trim() === ''}>
          Unlock
        </button>
      </form>
      <p id="code-error" className="form-error" role="alert">
        {error}
      </p>
    </div>
  );
}
