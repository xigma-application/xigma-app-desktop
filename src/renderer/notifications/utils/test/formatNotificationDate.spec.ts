import { describe, expect, it } from 'vitest';

import { formatNotificationDate } from '../formatNotificationDate';

const NOW = Date.parse('2026-12-06T12:00:00');

describe('formatNotificationDate', () => {
  it('says just now under a minute', () => {
    // result
    expect(formatNotificationDate('2026-12-06T11:59:40', NOW)).toBe('just now');
  });

  it('counts minutes and hours on the same day', () => {
    // result
    expect([formatNotificationDate('2026-12-06T11:55:00', NOW), formatNotificationDate('2026-12-06T09:00:00', NOW)]).toEqual(['5m', '3h']);
  });

  it('gives the day for older ones this year', () => {
    // result
    expect(formatNotificationDate('2026-12-02T10:00:00', NOW)).toBe('Dec 2');
  });

  it('adds the year for older years', () => {
    // result
    expect(formatNotificationDate('2025-03-14T10:00:00', NOW)).toBe('Mar 14, 2025');
  });
});
