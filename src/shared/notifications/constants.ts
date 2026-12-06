import { type TNotificationKind, type TNotificationRole } from './types';

// Mirrors @xigma/website-components' Notifications constants and their English texts.
export const REQUEST_KINDS: TNotificationKind[] = ['edit_request', 'view_request'];
export const MENTION_KINDS: TNotificationKind[] = ['board_mention', 'comment_mention'];

export const NOTIFICATION_SUBTITLES: Record<Exclude<TNotificationKind, 'comments'>, string> = {
  access_granted: 'You can view',
  board_mention: 'Mentioned you',
  comment_mention: 'Mentioned you',
  edit_request: 'Requested edit access',
  review_complete: 'Finished reviewing your assets',
  review_request: 'Asked you to review assets',
  view_request: 'Requested view access',
};

export const GRANTED_SUBTITLES: Record<TNotificationRole, string> = {
  editor: 'You can edit',
  viewer: 'You can view',
};

export const APPROVED_SUBTITLES: Record<TNotificationRole, string> = {
  editor: 'Can edit',
  viewer: 'Can view',
};
