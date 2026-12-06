import { describe, expect, it } from 'vitest';

import { notification } from '../../../../shared/notifications/test/fixtures';
import { getNotificationUrl } from '../getNotificationUrl';

describe('getNotificationUrl', () => {
  it('opens the comments of a file', () => {
    // result
    expect(getNotificationUrl(notification())).toBe('http://localhost:7710/design/k1/Landing-page?comments');
  });

  it('opens the mentioned comment and the edit request', () => {
    // result
    expect([
      getNotificationUrl(notification({ kind: 'comment_mention', subjectId: 'c 1' })),
      getNotificationUrl(notification({ kind: 'edit_request', subjectId: 'r1' })),
    ]).toEqual([
      'http://localhost:7710/design/k1/Landing-page?comment=c%201',
      'http://localhost:7710/design/k1/Landing-page?edit_request=r1',
    ]);
  });

  it('opens just the file for the other kinds', () => {
    // result
    expect(getNotificationUrl(notification({ kind: 'access_granted' }))).toBe('http://localhost:7710/design/k1/Landing-page');
  });
});
