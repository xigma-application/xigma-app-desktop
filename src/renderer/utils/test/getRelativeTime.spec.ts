import { describe, expect, it } from 'vitest';

import { getRelativeTime } from '../getRelativeTime';

const NOW = Date.parse('2026-12-06T12:00:00Z');

describe('getRelativeTime', () => {
  it('says Just now under a minute', () => {
    // result
    expect(getRelativeTime('2026-12-06T11:59:30Z', NOW)).toBe('Just now');
  });

  it('treats a time in the future as just now', () => {
    // result
    expect(getRelativeTime('2026-12-06T12:05:00Z', NOW)).toBe('Just now');
  });

  it('counts hours', () => {
    // result
    expect(getRelativeTime('2026-12-06T05:00:00Z', NOW)).toBe('7 hours ago');
  });

  it('says 1 day ago rather than yesterday, as in Figma', () => {
    // result
    expect(getRelativeTime('2026-12-05T11:00:00Z', NOW)).toBe('1 day ago');
  });

  it('moves to weeks, months and years', () => {
    // result
    expect([
      getRelativeTime('2026-11-20T12:00:00Z', NOW),
      getRelativeTime('2026-09-01T12:00:00Z', NOW),
      getRelativeTime('2024-12-01T12:00:00Z', NOW),
    ]).toEqual(['2 weeks ago', '3 months ago', '2 years ago']);
  });
});
