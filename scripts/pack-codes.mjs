// Makes unlock codes for paid packs.
//   npm run pack-codes -- keys                     make a key pair (once)
//   npm run pack-codes -- sign <packId> <orderId>  make a code for one buyer
// The private key stays in secrets/, which git ignores. Never commit or share it.
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const KEY_FILE = 'secrets/pack-private-key.json';
const ALGORITHM = { name: 'ECDSA', namedCurve: 'P-256' };
const [command, packId, orderId] = process.argv.slice(2);

if (command === 'keys') {
  const { privateKey, publicKey } = await crypto.subtle.generateKey(ALGORITHM, true, ['sign', 'verify']);
  await mkdir('secrets', { recursive: true });
  const text = JSON.stringify(await crypto.subtle.exportKey('jwk', privateKey));
  // "wx" refuses to replace an existing key, because that would break every code already sold.
  await writeFile(KEY_FILE, text, { flag: 'wx', mode: 0o600 });
  const { kty, crv, x, y } = await crypto.subtle.exportKey('jwk', publicKey);
  console.log(`Saved the private key to ${KEY_FILE}. Back it up somewhere safe.`);
  console.log('Set PACK_PUBLIC_KEY in src/domain/packs.ts to:');
  console.log(JSON.stringify({ kty, crv, x, y }));
} else if (command === 'sign' && /^[\w-]+$/.test(packId ?? '') && /^[\w-]+$/.test(orderId ?? '')) {
  const jwk = JSON.parse(await readFile(KEY_FILE, 'utf8'));
  const key = await crypto.subtle.importKey('jwk', jwk, ALGORITHM, false, ['sign']);
  const text = `${packId}.${orderId}`;
  const signature = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(text));
  console.log(`${text}.${Buffer.from(signature).toString('base64url')}`);
} else {
  console.error('Usage: pack-codes keys | pack-codes sign <packId> <orderId>  (letters, numbers, - and _ only)');
  process.exitCode = 1;
}
