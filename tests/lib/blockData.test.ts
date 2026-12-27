import { describe, it, expect } from 'vitest';
import { field, percent, scalar, toIds } from '../../app/lib/blockData';

describe('blockData', () => {
  it('unwraps merchant picker scalars', () => {
    expect(scalar('x')).toBe('x');
    expect(scalar(7)).toBe('7');
    expect(scalar(null)).toBe('');
    expect(scalar([{ value: 'a' }])).toBe('a');
    expect(scalar({ key: 'b' })).toBe('b');
    expect(scalar({ id: 9 })).toBe('9');
    expect(scalar({ source_value: [{ value: 'c' }] })).toBe('c');
  });

  it('keeps only positive numeric ids', () => {
    expect(toIds(undefined)).toEqual([]);
    expect(toIds('')).toEqual([]);
    expect(toIds(4)).toEqual([4]);
    expect(toIds(['4', 5, 'x', 0, -1])).toEqual([4, 5]);
    expect(toIds([{ value: '12' }, { key: 13 }])).toEqual([12, 13]);
    expect(toIds({ source_value: [{ value: '3' }] })).toEqual([3]);
  });

  it('reads collection rows with or without the items prefix', () => {
    expect(field({ title: 'a' }, 'title')).toBe('a');
    expect(field({ 'items.title': 'b' }, 'title')).toBe('b');
    expect(field({ 'tabs.title': 'c' }, 'title')).toBe('c');
    expect(field({ 'points.x': '64' }, 'x')).toBe('64');
    expect(field(undefined, 'title')).toBeUndefined();
  });

  it('clamps percentages and keeps the fallback', () => {
    expect(percent(20)).toBe(20);
    expect(percent('40%')).toBe(40);
    expect(percent(-5)).toBe(0);
    expect(percent(140)).toBe(100);
    expect(percent('x', 30)).toBe(30);
    expect(percent(undefined)).toBe(50);
  });
});
