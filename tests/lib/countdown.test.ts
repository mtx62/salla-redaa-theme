import { describe, it, expect } from 'vitest';
import { countdownParts, countdownTarget, pad2 } from '../../app/lib/countdown';

const at = (iso: string) => new Date(iso).getTime();

describe('countdown', () => {
  it('parses the formats Salla sends', () => {
    expect(countdownTarget('2026-12-31 23:59:00')?.getTime()).toBe(at('2026-12-31T23:59:00'));
    expect(countdownTarget('2026-12-31T23:59:00')?.getTime()).toBe(at('2026-12-31T23:59:00'));
    expect(countdownTarget(at('2026-12-31T23:59:00'))?.getTime()).toBe(at('2026-12-31T23:59:00'));
  });

  it('has no target for missing or invalid input', () => {
    for (const value of [undefined, null, '', '  ', 'not a date', {}]) {
      expect(countdownTarget(value)).toBeNull();
      expect(countdownParts(value, 0)).toBeNull();
    }
  });

  it('splits the remaining time into display parts', () => {
    const parts = countdownParts('2026-01-02T03:04:05', at('2026-01-01T00:00:00'));
    expect(parts).toMatchObject({ days: 1, hours: 3, minutes: 4, seconds: 5, expired: false });
  });

  it('stops at zero once the deadline passed', () => {
    const parts = countdownParts('2026-01-01T00:00:00', at('2026-02-01T00:00:00'));
    expect(parts).toMatchObject({ days: 0, hours: 0, minutes: 0, seconds: 0, total: 0, expired: true });
  });

  it('pads to two digits without going negative', () => {
    expect(pad2(0)).toBe('00');
    expect(pad2(7)).toBe('07');
    expect(pad2(59)).toBe('59');
    expect(pad2(-3)).toBe('00');
    expect(pad2(12.9)).toBe('12');
  });
});
