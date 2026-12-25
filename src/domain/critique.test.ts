import { expect, test, vi } from 'vitest';
import { rewordTip } from './critique';
import type { ScoreReport } from './types';

const report: ScoreReport = { total: 60, parts: [{ part: 'color', score: 0.4, weight: 24, stems: [0], tip: 'Swap it.' }], topTip: 'Swap it.' };
const URL = 'https://critique.test/reword';
const reply = (body: unknown, status = 200) => vi.fn(async () => new Response(JSON.stringify(body), { status }));

test('uses the reworded tip when the reply is good', async () => {
  expect(await rewordTip(report, URL, reply({ tip: 'Try white instead.' }))).toBe('Try white instead.');
});

test('asks nothing when no endpoint is set', async () => {
  const send = reply({ tip: 'x' });
  expect(await rewordTip(report, undefined, send)).toBe('Swap it.');
  expect(send).not.toHaveBeenCalled();
});

test('sends the score report and nothing else', async () => {
  const send = vi.fn<typeof fetch>(async () => new Response('{"tip":"ok"}'));
  await rewordTip(report, URL, send);
  expect(JSON.parse(send.mock.calls[0]![1]!.body as string)).toEqual({ report });
});

test.each([
  ['an error status', reply({ tip: 'x' }, 500)],
  ['no tip', reply({ text: 'x' })],
  ['an empty tip', reply({ tip: '  ' })],
  ['a very long tip', reply({ tip: 'x'.repeat(400) })],
  ['a network failure', vi.fn(async () => Promise.reject(new TypeError('offline')))],
])('falls back to the built-in tip after %s', async (_name, send) => {
  expect(await rewordTip(report, URL, send)).toBe('Swap it.');
});

test('gives up on a slow reply', async () => {
  const never = vi.fn<typeof fetch>(
    (_url, options) =>
      new Promise<Response>((_resolve, reject) => {
        options!.signal!.addEventListener('abort', () => reject(new Error('aborted')));
      }),
  );
  expect(await rewordTip(report, URL, never, 20)).toBe('Swap it.');
});
