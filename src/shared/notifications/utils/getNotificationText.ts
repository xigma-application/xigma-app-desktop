import { APPROVED_SUBTITLES, GRANTED_SUBTITLES, NOTIFICATION_SUBTITLES, REQUEST_KINDS } from '../constants';
import { type TNotification } from '../types';

type TNotificationText = { title: string; subtitle: string };

const getSubtitle = ({ kind, request, count }: TNotification): string => {
  switch (true) {
    case kind === 'access_granted' && request !== null:
      return GRANTED_SUBTITLES[request.role];
    case REQUEST_KINDS.includes(kind) && request?.decision === 'approved':
      return APPROVED_SUBTITLES[request.role];
    case kind === 'comments':
      return `${count} ${count === 1 ? 'comment' : 'comments'}`;
    default:
      return NOTIFICATION_SUBTITLES[kind as keyof typeof NOTIFICATION_SUBTITLES];
  }
};

// The row's bold line and the line under it, as NotificationRow shows them: access grants lead with the file,
// everything else with who did it and ends with the file's name.
export const getNotificationText = (notification: TNotification): TNotificationText => {
  const isGranted = notification.kind === 'access_granted';
  const subtitle = getSubtitle(notification);
  return {
    subtitle: isGranted ? subtitle : `${subtitle} · ${notification.file.name}`,
    title: isGranted ? notification.file.name : notification.actor.name,
  };
};

export const isPendingRequest = ({ kind, request }: TNotification): boolean => REQUEST_KINDS.includes(kind) && request?.decision === null;
