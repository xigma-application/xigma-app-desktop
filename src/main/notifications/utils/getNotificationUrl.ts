import { type TNotification } from '../../../shared/notifications/types';
import { getFileUrl } from '../../files/utils/getFileUrl';

// Mirrors notificationLink in @xigma/website-components: where in the file a notification leads.
const getLink = ({ kind, subjectId }: TNotification): string => {
  switch (kind) {
    case 'edit_request':
      return `edit_request=${encodeURIComponent(subjectId)}`;
    case 'comment_mention':
      return `comment=${encodeURIComponent(subjectId)}`;
    case 'comments':
      return 'comments';
    default:
      return '';
  }
};

// Notifications don't say the file's kind; like the files app they open it in Design, which redirects other kinds.
export const getNotificationUrl = (notification: TNotification): string => {
  const url = getFileUrl({ ...notification.file, kind: 'design' });
  const link = getLink(notification);
  return link ? `${url}?${link}` : url;
};
