import { describe, expect, it } from 'vitest';

import { notification } from '../../../../shared/notifications/test/fixtures';
import { filterNotifications } from '../filterNotifications';

describe('filterNotifications', () => {
  it('shows everything on All and only the unread on Unread', () => {
    // before
    const unread = notification();
    const read = notification({ id: 'n2', isRead: true });

    // result
    expect([filterNotifications([unread, read], 'all'), filterNotifications([unread, read], 'unread')]).toEqual([[unread, read], [unread]]);
  });
});
