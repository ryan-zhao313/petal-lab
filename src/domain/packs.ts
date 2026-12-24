export interface Pack {
  id: string;
  title: string;
  description: string;
  /** The hosted checkout page. The buy button stays hidden while this is null. */
  checkoutUrl: string | null;
}

export const packs: readonly Pack[] = [
  {
    id: 'table-workshop',
    title: 'Table centerpiece workshop',
    description: 'Low designs that guests can talk over, for dinners, parties and small weddings.',
    checkoutUrl: null,
  },
  {
    id: 'gift-recipes',
    title: 'Gift recipe pack',
    description: 'Bouquets for the moments when you want to get it right.',
    checkoutUrl: null,
  },
];

/** Checks unlock codes. Null until `npm run pack-codes -- keys` has made a key pair, which keeps unlocking switched off. */
export const PACK_PUBLIC_KEY: JsonWebKey | null = null;

/**
 * Codes look like `packId.orderId.signature`. They are checked in the browser with the public key, so no server is
 * needed. Returns the pack to unlock, or null when the code isn't genuine.
 */
export async function readUnlockCode(code: string, publicKey: JsonWebKey): Promise<string | null> {
  const [packId = '', orderId, signature, ...rest] = code.trim().split('.');
  if (!orderId || !signature || rest.length > 0 || !packs.some(({ id }) => id === packId)) return null;

  try {
    const key = await crypto.subtle.importKey('jwk', publicKey, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
    const signatureBytes = Uint8Array.from(atob(signature.replaceAll('-', '+').replaceAll('_', '/')), (char) => char.charCodeAt(0));
    const text = new TextEncoder().encode(`${packId}.${orderId}`);
    const isGenuine = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, signatureBytes, text);
    return isGenuine ? packId : null;
  } catch {
    return null;
  }
}
