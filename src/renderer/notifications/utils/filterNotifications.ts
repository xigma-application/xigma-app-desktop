import { type TNotification } from '../../../shared/notifications/types';

export type TNotificationsTab = 'all' | 'unread';

export const filterNotifications = (notifications: TNotification[], tab: TNotificationsTab): TNotification[] =>
  tab === 'unread' ? notifications.filter(({ isRead }) => !isRead) : notifications;
