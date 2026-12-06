import path from 'node:path';
import { BrowserWindow, Notification, nativeImage, screen, Tray } from 'electron';

import { IPC } from '../../shared/constants';
import { type TNotification, type TNotificationsState, type TRequestDecision } from '../../shared/notifications/types';
import { getNotificationText } from '../../shared/notifications/utils/getNotificationText';
import { answerRequest, fetchNotifications, markNotificationsRead } from './notificationsApi';
import { POLL_EVERY_MS } from './constants';
import { getNewNotifications } from './utils/getNewNotifications';
import { getNotificationUrl } from './utils/getNotificationUrl';
import { getPanelBounds } from './utils/getPanelBounds';

const ASSETS = path.join(__dirname, 'assets');
const PANEL_PAGE = path.join(__dirname, '..', 'renderer', 'notifications', 'index.html');
const PANEL_PRELOAD = path.join(__dirname, '..', 'preload', 'notifications.js');

const loadIcon = (name: string): Electron.NativeImage => {
  const icon = nativeImage.createFromPath(path.join(ASSETS, `${name}.png`));
  icon.setTemplateImage(true);
  return icon;
};

type TCallbacks = { openUrl: (url: string) => void; openHome: () => void };

// Xigma in the menu bar, as Figma desktop puts itself there: its icon gets a dot for unread notifications and opens a
// panel with them; new ones also show as system notifications.
export class NotificationsTray {
  private tray: Tray | null = null;
  private panel: BrowserWindow | null = null;
  private state: TNotificationsState = { status: 'loading' };
  private known: Set<string> | null = null;
  private timer: NodeJS.Timeout | null = null;

  constructor(private readonly callbacks: TCallbacks) {}

  show(): void {
    if (!this.tray) {
      this.tray = new Tray(loadIcon('trayTemplate'));
      this.tray.setToolTip('Xigma');
      this.tray.on('click', () => this.togglePanel());
      this.timer = setInterval(() => void this.refresh(), POLL_EVERY_MS);
      void this.refresh();
    }
  }

  hide(): void {
    this.panel?.destroy();
    this.panel = null;
    this.tray?.destroy();
    this.tray = null;
    if (this.timer) {
      clearInterval(this.timer);
    }
  }

  get current(): TNotificationsState {
    return this.state;
  }

  async refresh(): Promise<TNotificationsState> {
    const next = await fetchNotifications();
    if (next.status === 'ok') {
      getNewNotifications(this.known, next.notifications).forEach((notification) => this.notify(notification));
      this.known = new Set(next.notifications.map(({ id }) => id));
    }
    this.setState(next);
    return next;
  }

  open(notification: TNotification): void {
    this.panel?.hide();
    this.callbacks.openUrl(getNotificationUrl(notification));
    if (!notification.isRead) {
      this.updateRead(notification.ids);
      void markNotificationsRead(notification.ids);
    }
  }

  openHome(): void {
    this.panel?.hide();
    this.callbacks.openHome();
  }

  markRead(ids?: string[]): void {
    this.updateRead(ids);
    void markNotificationsRead(ids);
  }

  async answer(notification: TNotification, decision: TRequestDecision): Promise<void> {
    const response = await answerRequest(notification.subjectId, decision);
    if (response.status >= 200 && response.status < 300) {
      void markNotificationsRead(notification.ids);
    }
    await this.refresh();
  }

  private updateRead(ids?: string[]): void {
    if (this.state.status === 'ok') {
      const isTarget = ({ ids: own }: TNotification): boolean => !ids || own.some((id) => ids.includes(id));
      this.setState({
        ...this.state,
        notifications: this.state.notifications.map((item) => (isTarget(item) ? { ...item, isRead: true } : item)),
      });
    }
  }

  private setState(state: TNotificationsState): void {
    this.state = state;
    const hasUnread = state.status === 'ok' && state.notifications.some(({ isRead }) => !isRead);
    this.tray?.setImage(loadIcon(hasUnread ? 'trayUnreadTemplate' : 'trayTemplate'));
    this.panel?.webContents.send(IPC.notificationsChanged, state);
  }

  private notify(notification: TNotification): void {
    const { title, subtitle } = getNotificationText(notification);
    const toast = new Notification({ body: subtitle, silent: false, title });
    toast.on('click', () => this.open(notification));
    toast.show();
  }

  private createPanel(): BrowserWindow {
    const panel = new BrowserWindow({
      alwaysOnTop: true,
      backgroundColor: '#2c2c2c',
      frame: false,
      fullscreenable: false,
      maximizable: false,
      minimizable: false,
      movable: false,
      resizable: false,
      show: false,
      skipTaskbar: true,
      webPreferences: { contextIsolation: true, nodeIntegration: false, preload: PANEL_PRELOAD, sandbox: true },
    });
    panel.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
    panel.on('blur', () => panel.hide());
    void panel.loadFile(PANEL_PAGE);
    return panel;
  }

  private togglePanel(): void {
    this.panel ??= this.createPanel();
    if (this.panel.isVisible()) {
      this.panel.hide();
      return;
    }
    const trayBounds = this.tray?.getBounds() ?? { height: 0, width: 0, x: 0, y: 0 };
    const { workArea } = screen.getDisplayMatching(trayBounds);
    this.panel.setBounds(getPanelBounds(trayBounds, workArea));
    this.panel.show();
    this.panel.focus();
    void this.refresh();
  }
}
