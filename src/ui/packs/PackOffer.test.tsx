import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';
import { packs } from '../../domain/packs';
import { App } from '../App';
import { PackOffer } from './PackOffer';

const pack = packs[0]!;

afterEach(() => {
  cleanup();
  localStorage.clear();
  window.location.hash = '';
});

async function makeKeyAndCode() {
  const keys = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  const text = `${pack.id}.order-1`;
  const signature = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, keys.privateKey, new TextEncoder().encode(text));
  return {
    publicKey: await crypto.subtle.exportKey('jwk', keys.publicKey),
    code: `${text}.${Buffer.from(signature).toString('base64url')}`,
  };
}

function enterCode(code: string) {
  fireEvent.change(screen.getByLabelText('Unlock code'), { target: { value: code } });
  fireEvent.click(screen.getByRole('button', { name: 'Unlock' }));
}

test('a paid lesson is closed until its pack is unlocked, then opens', async () => {
  window.location.hash = '/lessons/low-and-lush';
  render(<App />);
  expect(screen.queryByRole('region', { name: 'Stems to add' })).toBeNull();

  const { publicKey, code } = await makeKeyAndCode();
  render(<PackOffer pack={pack} publicKey={publicKey} />);
  enterCode(code);

  await waitFor(() => expect(screen.getByRole('region', { name: 'Stems to add' })).toBeTruthy());
});

test('a wrong code explains itself and unlocks nothing', async () => {
  const { publicKey } = await makeKeyAndCode();
  render(<PackOffer pack={pack} publicKey={publicKey} />);
  enterCode(`${pack.id}.order-1.AAAA`);

  await waitFor(() => expect(screen.getByRole('alert').textContent).toContain("doesn't open this pack"));
  expect(localStorage.getItem('petal-lab:unlocked')).toBeNull();
});

test('no buy button appears while there is no checkout page', async () => {
  const { publicKey } = await makeKeyAndCode();
  render(<PackOffer pack={{ ...pack, checkoutUrl: null }} publicKey={publicKey} />);
  expect(screen.queryByRole('link', { name: 'Buy this pack' })).toBeNull();
});
