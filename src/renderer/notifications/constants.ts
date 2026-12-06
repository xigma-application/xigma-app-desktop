import { type TNotificationKind } from '../../shared/notifications/types';

const svg = (body: string): string =>
  `<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

// Small glyphs in the badge on each avatar, standing in for NOTIFICATION_ICONS in @xigma/website-components.
export const KIND_ICONS: Record<TNotificationKind | 'approved', string> = {
  access_granted: svg('<path d="M3 13l1-3.5 6.5-6.5 2.5 2.5L6.5 12z"/><circle cx="9.5" cy="6.5" r="1"/>'),
  approved: svg('<path d="M3.5 8.5l3 3 6-7"/>'),
  board_mention: svg('<circle cx="8" cy="8" r="2.5"/><path d="M10.5 8v1a2 2 0 004 0V8a6.5 6.5 0 10-2.5 5.1"/>'),
  comment_mention: svg('<circle cx="8" cy="8" r="2.5"/><path d="M10.5 8v1a2 2 0 004 0V8a6.5 6.5 0 10-2.5 5.1"/>'),
  comments: svg('<path d="M8 2.5a5.5 5.5 0 015.5 5.5A5.5 5.5 0 018 13.5H2.5V8A5.5 5.5 0 018 2.5z"/>'),
  edit_request: svg('<circle cx="8" cy="8" r="5.5"/><path d="M6.5 6.3a1.6 1.6 0 113 .8c-.5.4-1.5.8-1.5 1.7M8 11h.01"/>'),
  review_complete: svg('<path d="M3.5 8.5l3 3 6-7"/>'),
  review_request: svg('<path d="M1.5 8s2.4-4.5 6.5-4.5S14.5 8 14.5 8 12.1 12.5 8 12.5 1.5 8 1.5 8z"/><circle cx="8" cy="8" r="1.8"/>'),
  view_request: svg('<circle cx="8" cy="8" r="5.5"/><path d="M6.5 6.3a1.6 1.6 0 113 .8c-.5.4-1.5.8-1.5 1.7M8 11h.01"/>'),
};

export const HOME_ICON =
  '<svg width="20" height="20" viewBox="0 0 16 16" fill="none" stroke="currentColor"><path d="M2.5 7 8 2.5 13.5 7v6.5h-4v-4h-3v4h-4z"/></svg>';

export const MESSAGES = {
  empty: "You don't have any notifications.",
  emptyUnread: "You're all caught up.",
  error: "Couldn't load notifications. Check that the API server is running.",
  loading: 'Loading notifications…',
  signedOut: 'Sign in to Xigma to see your notifications.',
};
