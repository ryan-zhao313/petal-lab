import { useEffect, useState } from 'react';
import { rewordTip } from '../../domain/critique';
import type { ScoreReport } from '../../domain/types';

const ENDPOINT = import.meta.env.VITE_CRITIQUE_URL as string | undefined;
const WAIT_FOR_PAUSE_MS = 1500;

/** Shows the built-in tip at once, then a reworded one if an endpoint is set and the player pauses. */
export function useRewordedTip(report: ScoreReport): string | null {
  const [reworded, setReworded] = useState<{ report: ScoreReport; tip: string | null } | null>(null);

  useEffect(() => {
    if (!ENDPOINT) return;
    let isCurrent = true;
    const timer = setTimeout(async () => {
      const tip = await rewordTip(report, ENDPOINT);
      if (isCurrent) setReworded({ report, tip });
    }, WAIT_FOR_PAUSE_MS);
    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [report]);

  return reworded?.report === report ? reworded.tip : report.topTip;
}
