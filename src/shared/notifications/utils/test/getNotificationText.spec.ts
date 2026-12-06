import { describe, expect, it } from 'vitest';

import { getNotificationText, isPendingRequest } from '../getNotificationText';
import { notification } from '../../test/fixtures';

describe('getNotificationText', () => {
  it('counts comments and names the file', () => {
    // result
    expect([getNotificationText(notification({ count: 1 })), getNotificationText(notification({ count: 3 }))]).toEqual([
      { subtitle: '1 comment · Landing page', title: 'Ada Lovelace' },
      { subtitle: '3 comments · Landing page', title: 'Ada Lovelace' },
    ]);
  });

  it('leads an access grant with the file and the role', () => {
    // result
    expect(getNotificationText(notification({ kind: 'access_granted', request: { decision: null, role: 'editor' } }))).toEqual({
      subtitle: 'You can edit',
      title: 'Landing page',
    });
  });

  it('says what an approved request gave', () => {
    // result
    expect(getNotificationText(notification({ kind: 'edit_request', request: { decision: 'approved', role: 'editor' } })).subtitle).toBe(
      'Can edit · Landing page',
    );
  });

  it('names the other kinds', () => {
    // result
    expect(
      [
        getNotificationText(notification({ kind: 'comment_mention' })),
        getNotificationText(notification({ kind: 'view_request', request: { decision: null, role: 'viewer' } })),
        getNotificationText(notification({ kind: 'access_granted' })),
      ].map(({ subtitle }) => subtitle),
    ).toEqual(['Mentioned you · Landing page', 'Requested view access · Landing page', 'You can view']);
  });
});

describe('isPendingRequest', () => {
  it('is true only for an access request nobody answered yet', () => {
    // result
    expect([
      isPendingRequest(notification({ kind: 'edit_request', request: { decision: null, role: 'editor' } })),
      isPendingRequest(notification({ kind: 'edit_request', request: { decision: 'declined', role: 'editor' } })),
      isPendingRequest(notification({ kind: 'comments' })),
    ]).toEqual([true, false, false]);
  });
});
