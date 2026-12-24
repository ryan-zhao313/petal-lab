import type { ScoreReport } from './types';

const TIMEOUT_MS = 4000;
const MAX_TIP_LENGTH = 300;

type Send = (url: string, options: RequestInit) => Promise<Response>;

/**
 * Asks an optional hosted model to reword the top tip. The score never changes. Any problem at all returns the built-in
 * tip, so the player never sees an error.
 */
export async function rewordTip(
  report: ScoreReport,
  endpoint: string | undefined,
  send: Send = fetch,
  timeoutMs = TIMEOUT_MS,
): Promise<string | null> {
  if (!endpoint || !report.topTip) return report.topTip;
  try {
    const response = await send(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ report }),
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!response.ok) return report.topTip;
    const { tip } = (await response.json()) as { tip?: unknown };
    const isUsable = typeof tip === 'string' && tip.trim() !== '' && tip.length <= MAX_TIP_LENGTH;
    return isUsable ? tip.trim() : report.topTip;
  } catch {
    return report.topTip;
  }
}
