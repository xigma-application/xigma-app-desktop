import { type TNotification, type TNotificationsState, type TRequestDecision } from './notifications/types';

export type TAppName = 'auth' | 'files' | 'design' | 'jam' | 'slides' | 'site' | 'buzz' | 'make' | 'spec' | 'weave';

export type TTabKind = 'home' | 'newTab' | 'app';

export type TFileKind = 'buzz' | 'design' | 'jam' | 'make' | 'site' | 'slides' | 'spec' | 'weave';

export type TRecentFile = {
  key: string;
  kind: TFileKind;
  name: string;
  thumbnailUrl: string | null;
  viewedAt: string;
};

export type TRecentsResult = { status: 'ok'; files: TRecentFile[] } | { status: 'signedOut' } | { status: 'error' };

export type TTabState = {
  id: number;
  kind: TTabKind;
  app: TAppName | null;
  title: string;
  isLoading: boolean;
};

export type TClosedTabState = {
  // Position in the closed stack, passed back to reopen exactly this tab.
  index: number;
  kind: TTabKind;
  app: TAppName | null;
  title: string;
};

export type TTabsState = {
  tabs: TTabState[];
  activeId: number;
  closed: TClosedTabState[];
  isTabsMenuOpen: boolean;
  platform: NodeJS.Platform;
};

// Exposed to the shell's own pages (tab bar, tabs menu, new tab page) as window.xigmaShell.
export type TXigmaShell = {
  onTabsState: (listener: (state: TTabsState) => void) => void;
  onTabsMenuOpened: (listener: () => void) => void;
  activateTab: (id: number) => void;
  closeTab: (id: number) => void;
  reopenClosed: (index: number) => void;
  openNewTab: () => void;
  openApp: (app: TAppName, path?: string) => void;
  toggleTabsMenu: () => void;
  closeTabsMenu: () => void;
  resizeTabsMenu: (height: number) => void;
  getRecents: () => Promise<TRecentsResult>;
  // Both replace the calling new tab page with the file, as in Figma.
  openFile: (file: TRecentFile) => void;
  createFile: (kind: TFileKind) => void;
};

// Exposed to the menu bar notifications panel as window.xigmaNotifications.
export type TXigmaNotifications = {
  getNotifications: () => Promise<TNotificationsState>;
  onNotificationsChanged: (listener: (state: TNotificationsState) => void) => void;
  markRead: (ids?: string[]) => void;
  answerRequest: (notification: TNotification, decision: TRequestDecision) => void;
  open: (notification: TNotification) => void;
  openHome: () => void;
};

// Exposed to every app tab as window.xigmaDesktop; the apps read it through TXigmaDesktop / getXigmaDesktop in @xigma/utils.
export type TXigmaDesktop = {
  isDesktop: true;
  platform: NodeJS.Platform;
  openApp: (app: TAppName, path?: string) => void;
};
