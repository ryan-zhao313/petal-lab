import { beforeAll, expect, test } from 'vitest';
import { lessons } from './lessons';
import { packs, readUnlockCode } from './packs';

const ALGORITHM = { name: 'ECDSA', namedCurve: 'P-256' };
let publicKey: JsonWebKey;
let signCode: (packId: string, orderId: string) => Promise<string>;

beforeAll(async () => {
  const keys = await crypto.subtle.generateKey(ALGORITHM, true, ['sign', 'verify']);
  publicKey = await crypto.subtle.exportKey('jwk', keys.publicKey);
  signCode = async (packId, orderId) => {
    const text = `${packId}.${orderId}`;
    const signature = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, keys.privateKey, new TextEncoder().encode(text));
    return `${text}.${Buffer.from(signature).toString('base64url')}`;
  };
});

const packId = packs[0]!.id;

test('a signed code unlocks its pack, even with stray spaces around it', async () => {
  expect(await readUnlockCode(`  ${await signCode(packId, 'A1')}\n`, publicKey)).toBe(packId);
});

test('an altered code unlocks nothing', async () => {
  const code = await signCode(packId, 'A1');
  expect(await readUnlockCode(code.replace('.A1.', '.A2.'), publicKey)).toBeNull();
});

test('a code cannot be moved to another pack', async () => {
  const code = await signCode('some-other-pack', 'A1');
  expect(await readUnlockCode(code, publicKey)).toBeNull();
  expect(await readUnlockCode(code.replace('some-other-pack', packId), publicKey)).toBeNull();
});

test('a code signed with a different key unlocks nothing', async () => {
  const other = await crypto.subtle.generateKey(ALGORITHM, true, ['sign', 'verify']);
  const otherPublicKey = await crypto.subtle.exportKey('jwk', other.publicKey);
  expect(await readUnlockCode(await signCode(packId, 'A1'), otherPublicKey)).toBeNull();
});

test.each(['', 'hello', 'a.b.c', '...'])('nonsense code "%s" unlocks nothing', async (code) => {
  expect(await readUnlockCode(code, publicKey)).toBeNull();
});

test('every pack lesson belongs to a real pack, and every pack has lessons', () => {
  const used = new Set(lessons.flatMap((lesson) => lesson.packId ?? []));
  expect(used).toEqual(new Set(packs.map(({ id }) => id)));
});
