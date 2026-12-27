import { useEffect, useState } from 'react';
import { countdownParts, type CountdownParts } from '../lib/countdown';

/**
 * Live countdown to a merchant date. SSR renders the zero state (`ready:
 * false`); the first client tick fills the real value, so no hydration
 * mismatch and no "expired" flash.
 */
export function useCountdown(target: unknown, intervalMs = 1000): { parts: CountdownParts | null; ready: boolean } {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);

  return {
    parts: countdownParts(target, now ?? 0),
    ready: now !== null,
  };
}