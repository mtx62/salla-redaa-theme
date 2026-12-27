import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useCountdown } from '../../app/hooks/useCountdown';

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
});

afterEach(() => {
  vi.useRealTimers();
});

describe('useCountdown', () => {
  it('hydrates the current time after mount and ticks every second', () => {
    const { result } = renderHook(() => useCountdown('2026-01-01T00:00:10Z'));
    expect(result.current.ready).toBe(true);
    expect(result.current.parts).toMatchObject({ minutes: 0, seconds: 10, expired: false });

    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(result.current.parts).toMatchObject({ minutes: 0, seconds: 7, expired: false });

    act(() => {
      vi.advanceTimersByTime(7000);
    });
    expect(result.current.parts).toMatchObject({ total: 0, expired: true });
  });

  it('supports a custom interval', () => {
    const { result } = renderHook(() => useCountdown('2026-01-01T01:00:00Z', 5000));
    expect(result.current.parts?.hours).toBe(1);
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(result.current.parts?.minutes).toBe(59);
    expect(result.current.parts?.seconds).toBe(55);
  });

  it('reports ready with no parts for a missing or invalid target', () => {
    const { result } = renderHook(() => useCountdown('not a date'));
    expect(result.current.ready).toBe(true);
    expect(result.current.parts).toBeNull();
  });

  it('clears its interval on unmount', () => {
    const clear = vi.spyOn(window, 'clearInterval');
    const { unmount } = renderHook(() => useCountdown('2026-01-01T00:00:10Z'));
    unmount();
    expect(clear).toHaveBeenCalled();
  });
});
