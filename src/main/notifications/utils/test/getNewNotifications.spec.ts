import { describe, expect, it } from 'vitest';

import { notification } from '../../../../shared/notifications/test/fixtures';
import { getNewNotifications } from '../getNewNotifications';

describe('getNewNotifications', () => {
  it('gives nothing on the first check', () => {
    // result
    expect(getNewNotifications(null, [notification()])).toEqual([]);
  });

  it('gives the unread ones not seen before', () => {
    // before
    const fresh = notification({ id: 'n2' });

    // result
    expect(getNewNotifications(new Set(['n1']), [notification(), fresh, notification({ id: 'n3', isRead: true })])).toEqual([fresh]);
  });
});
