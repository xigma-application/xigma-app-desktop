// The API's /v1/notifications rows (TNotification in @xigma/api), as far as the panel needs them.
export type TNotificationKind =
  | 'access_granted'
  | 'board_mention'
  | 'comment_mention'
  | 'comments'
  | 'edit_request'
  | 'review_complete'
  | 'review_request'
  | 'view_request';

export type TNotificationRole = 'editor' | 'viewer';

export type TRequestDecision = 'approved' | 'declined';

export type TNotification = {
  actor: { avatarColor: string; avatarUrl: string | null; id: string; name: string };
  count: number;
  createdAt: string;
  excerpt: string;
  file: { id: string; key: string; name: string; teamId: string };
  id: string;
  ids: string[];
  isRead: boolean;
  kind: TNotificationKind;
  request: { decision: TRequestDecision | null; role: TNotificationRole } | null;
  subjectId: string;
};

export type TNotificationsUser = { avatarColor: string; avatarUrl: string | null; name: string };

export type TNotificationsState =
  | { status: 'ok'; notifications: TNotification[]; user: TNotificationsUser | null }
  | { status: 'signedOut' }
  | { status: 'error' }
  | { status: 'loading' };
