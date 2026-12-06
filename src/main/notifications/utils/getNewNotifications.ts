import { type TNotification } from '../../../shared/notifications/types';

// Unread notifications that weren't there on the last check: those get a system notification. The first check (no
// earlier ids) only remembers what is there, so starting the app doesn't replay the whole list.
export const getNewNotifications = (known: Set<string> | null, notifications: TNotification[]): TNotification[] =>
  known ? notifications.filter((notification) => !notification.isRead && !known.has(notification.id)) : [];
