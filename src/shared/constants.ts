import { type TAppName } from './types';

export const DEEP_LINK_SCHEME = 'xigma';
export const TAB_BAR_HEIGHT = 40;
export const TABS_MENU_WIDTH = 300;
export const RECENTLY_CLOSED_LIMIT = 10;
export const SHARED_APP_FILES = '_shared';
export const IPC = {
  activateTab: 'tabs:activate',
  answerNotificationRequest: 'notifications:answer',
  closeTab: 'tabs:close',
  closeTabsMenu: 'tabs-menu:close',
  createFile: 'files:create',
  getNotifications: 'notifications:get',
  getRecents: 'files:recents',
  markNotificationsRead: 'notifications:read',
  notificationsChanged: 'notifications:changed',
  openApp: 'tabs:open-app',
  openFile: 'files:open',
  openHomeFromPanel: 'notifications:home',
  openNewTab: 'tabs:new',
  openNotification: 'notifications:open',
  reopenClosed: 'tabs:reopen-closed',
  resizeTabsMenu: 'tabs-menu:resize',
  tabsMenuOpened: 'tabs-menu:opened',
  tabsState: 'tabs:state',
  toggleTabsMenu: 'tabs-menu:toggle',
} as const;

// Same ports as DEV_PORTS in @xigma/utils (xigma-app-shared): the apps reach each other, the API and
// sign-in through http://localhost:<port>, so the shell serves every app on its own port.
export const APP_PORTS: Record<TAppName, number> = {
  auth: 7725,
  buzz: 7716,
  design: 7710,
  files: 7705,
  jam: 7711,
  make: 7713,
  site: 7718,
  slides: 7714,
  spec: 7712,
  weave: 7719,
};

export const APP_NAMES = Object.keys(APP_PORTS) as TAppName[];
