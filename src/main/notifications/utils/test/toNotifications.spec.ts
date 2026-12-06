import { describe, expect, it } from 'vitest';

import { notification } from '../../../../shared/notifications/test/fixtures';
import { toNotifications } from '../toNotifications';

describe('toNotifications', () => {
  it('keeps whole notifications', () => {
    // result
    expect(toNotifications([notification()])).toEqual([notification()]);
  });

  it('drops rows without what the panel shows', () => {
    // result
    expect(toNotifications([{ id: 'x' }, { ...notification(), actor: null }, null])).toEqual([]);
  });

  it('gives nothing for a response that is not a list', () => {
    // result
    expect(toNotifications({ error: 'not_signed_in' })).toEqual([]);
  });
});
