import { type TNotificationsState, type TNotificationsUser, type TRequestDecision } from '../../shared/notifications/types';
import { API_SERVER_URL, AUTH_SERVER_URL } from '../files/constants';
import { isSuccess, request } from '../http/request';
import { toNotifications } from './utils/toNotifications';

const toUser = (data: unknown): TNotificationsUser | null => {
  const user = data as Partial<TNotificationsUser> | null;
  return typeof user?.name === 'string'
    ? { avatarColor: user.avatarColor ?? '#8c8c8c', avatarUrl: user.avatarUrl ?? null, name: user.name }
    : null;
};

export const fetchNotifications = async (): Promise<TNotificationsState> => {
  const [notifications, me] = await Promise.all([request(`${API_SERVER_URL}/v1/notifications`), request(`${AUTH_SERVER_URL}/v1/me`)]);
  switch (true) {
    case notifications.status === 401:
      return { status: 'signedOut' };
    case isSuccess(notifications):
      return { notifications: toNotifications(notifications.data), status: 'ok', user: isSuccess(me) ? toUser(me.data) : null };
    default:
      return { status: 'error' };
  }
};

const postJson = (url: string, body: unknown = {}): ReturnType<typeof request> =>
  request(url, { body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' }, method: 'POST' });

// No ids marks every notification read, as "Mark all as read" does in the files app.
export const markNotificationsRead = (ids?: string[]): ReturnType<typeof request> =>
  postJson(`${API_SERVER_URL}/v1/notifications/read`, ids ? { ids } : {});

export const answerRequest = (requestId: string, decision: TRequestDecision): ReturnType<typeof request> =>
  postJson(`${API_SERVER_URL}/v1/edit-requests/${encodeURIComponent(requestId)}/${decision === 'approved' ? 'approve' : 'decline'}`);
