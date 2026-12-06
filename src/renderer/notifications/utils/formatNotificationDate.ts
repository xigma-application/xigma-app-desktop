const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

// As in Figma's notifications: "just now", "5m", "3h", then the day ("Dec 2"), with the year once it isn't this one.
export const formatNotificationDate = (iso: string, now: number): string => {
  const elapsed = Math.max(0, now - Date.parse(iso));
  const date = new Date(iso);
  switch (true) {
    case elapsed < MINUTE:
      return 'just now';
    case elapsed < HOUR:
      return `${Math.floor(elapsed / MINUTE)}m`;
    case elapsed < DAY:
      return `${Math.floor(elapsed / HOUR)}h`;
    case date.getFullYear() === new Date(now).getFullYear():
      return date.toLocaleDateString('en', { day: 'numeric', month: 'short' });
    default:
      return date.toLocaleDateString('en', { day: 'numeric', month: 'short', year: 'numeric' });
  }
};
