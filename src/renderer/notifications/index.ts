import { type TNotification, type TNotificationsState, type TNotificationsUser } from '../../shared/notifications/types';
import { getNotificationText, isPendingRequest } from '../../shared/notifications/utils/getNotificationText';
import { MENTION_KINDS, REQUEST_KINDS } from '../../shared/notifications/constants';
import { type TXigmaNotifications } from '../../shared/types';
import { HOME_ICON, KIND_ICONS, MESSAGES } from './constants';
import { filterNotifications, type TNotificationsTab } from './utils/filterNotifications';
import { formatNotificationDate } from './utils/formatNotificationDate';

declare global {
  interface Window {
    xigmaNotifications: TXigmaNotifications;
  }
}

const bridge = window.xigmaNotifications;
const homeButton = document.getElementById('home') as HTMLButtonElement;
const me = document.getElementById('me') as HTMLElement;
const tabAll = document.getElementById('tab-all') as HTMLButtonElement;
const tabUnread = document.getElementById('tab-unread') as HTMLButtonElement;
const markAll = document.getElementById('mark-all') as HTMLButtonElement;
const list = document.getElementById('list') as HTMLElement;
const message = document.getElementById('message') as HTMLElement;

let state: TNotificationsState = { status: 'loading' };
let tab: TNotificationsTab = 'all';

const fillAvatar = (element: HTMLElement, person: TNotificationsUser): void => {
  element.style.background = person.avatarColor;
  if (person.avatarUrl) {
    const image = document.createElement('img');
    image.src = person.avatarUrl;
    image.alt = '';
    element.replaceChildren(image);
    return;
  }
  element.textContent = person.name.trim().charAt(0).toUpperCase();
};

const getKindIcon = (notification: TNotification): string =>
  REQUEST_KINDS.includes(notification.kind) && notification.request?.decision === 'approved'
    ? KIND_ICONS.approved
    : KIND_ICONS[notification.kind];

const createSpan = (className: string, text = ''): HTMLSpanElement => {
  const span = document.createElement('span');
  span.className = className;
  span.textContent = text;
  return span;
};

const createActions = (notification: TNotification): HTMLElement => {
  const actions = createSpan('Notifications__actions');
  const decline = document.createElement('button');
  decline.type = 'button';
  decline.className = 'Notifications__action';
  decline.textContent = 'Decline';
  decline.addEventListener('click', () => bridge.answerRequest(notification, 'declined'));
  const accept = document.createElement('button');
  accept.type = 'button';
  accept.className = 'Notifications__action Notifications__action--primary';
  accept.textContent = 'Accept';
  accept.addEventListener('click', () => bridge.answerRequest(notification, 'approved'));
  actions.append(decline, accept);
  return actions;
};

const createRow = (notification: TNotification, now: number): HTMLElement => {
  const { title, subtitle } = getNotificationText(notification);
  const row = createSpan('Notifications__row');
  row.role = 'listitem';
  const open = document.createElement('button');
  open.type = 'button';
  open.className = 'Notifications__open';
  open.addEventListener('click', () => bridge.open(notification));
  const who = createSpan('Notifications__who');
  const avatar = createSpan('Notifications__avatar');
  fillAvatar(avatar, notification.actor);
  const kind = createSpan('Notifications__kind');
  kind.innerHTML = getKindIcon(notification);
  who.append(avatar, kind);
  const top = createSpan('Notifications__top');
  const dot = createSpan(`Notifications__dot${notification.isRead ? '' : ' Notifications__dot--unread'}`);
  top.append(
    createSpan('Notifications__actor', title),
    createSpan('Notifications__date', formatNotificationDate(notification.createdAt, now)),
    dot,
  );
  const content = createSpan('Notifications__content');
  content.append(top, createSpan('Notifications__subtitle', subtitle));
  if (MENTION_KINDS.includes(notification.kind) && notification.excerpt) {
    content.append(createSpan('Notifications__excerpt', notification.excerpt));
  }
  open.append(who, content);
  row.append(open);
  if (isPendingRequest(notification)) {
    row.append(createActions(notification));
  }
  return row;
};

const getMessage = (shown: TNotification[]): string => {
  switch (state.status) {
    case 'ok':
      return shown.length > 0 ? '' : tab === 'unread' ? MESSAGES.emptyUnread : MESSAGES.empty;
    default:
      return MESSAGES[state.status];
  }
};

const render = (): void => {
  const notifications = state.status === 'ok' ? state.notifications : [];
  const shown = filterNotifications(notifications, tab);
  const unread = notifications.filter(({ isRead }) => !isRead).length;
  const now = Date.now();
  tabAll.classList.toggle('Notifications__tab--selected', tab === 'all');
  tabUnread.classList.toggle('Notifications__tab--selected', tab === 'unread');
  tabUnread.textContent = unread > 0 ? `Unread (${unread})` : 'Unread';
  markAll.disabled = unread === 0;
  me.replaceChildren();
  if (state.status === 'ok' && state.user) {
    fillAvatar(me, state.user);
  }
  list.replaceChildren(...shown.map((notification) => createRow(notification, now)));
  message.textContent = getMessage(shown);
};

const setState = (next: TNotificationsState): void => {
  state = next;
  render();
};

const selectTab = (next: TNotificationsTab): void => {
  tab = next;
  render();
};

homeButton.innerHTML = HOME_ICON;
homeButton.addEventListener('click', () => bridge.openHome());
tabAll.addEventListener('click', () => selectTab('all'));
tabUnread.addEventListener('click', () => selectTab('unread'));
markAll.addEventListener('click', () => bridge.markRead());
// Opening the panel focuses its first button, which would draw a focus ring Figma's panel doesn't have.
window.addEventListener('focus', () => (document.activeElement as HTMLElement | null)?.blur());
bridge.onNotificationsChanged(setState);
render();
void bridge.getNotifications().then(setState);
