/** Pure countdown math — shared by the offer block, product discount badge and tests. */
export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  total: number;
  expired: boolean;
}

/** Parse the date formats Salla sends (`YYYY-MM-DD HH:mm:ss`, ISO, epoch ms). */
export function countdownTarget(value: unknown): Date | null {
  if (typeof value === 'number' && Number.isFinite(value)) return new Date(value);
  if (typeof value !== 'string') return null;
  const text = value.trim();
  if (!text) return null;
  const normalized = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(text) ? text.replace(' ', 'T') : text;
  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Time left until `target`; `null` when the merchant supplied no usable date. */
export function countdownParts(target: unknown, now = Date.now()): CountdownParts | null {
  const date = countdownTarget(target);
  if (!date) return null;
  const total = Math.max(0, date.getTime() - now);
  const seconds = Math.floor(total / 1000);
  return {
    days: Math.floor(seconds / 86_400),
    hours: Math.floor((seconds % 86_400) / 3_600),
    minutes: Math.floor((seconds % 3_600) / 60),
    seconds: seconds % 60,
    total,
    expired: total <= 0,
  };
}

/** Two-digit display value for a countdown tile. */
export function pad2(value: number): string {
  return String(Math.max(0, Math.trunc(value))).padStart(2, '0');
}