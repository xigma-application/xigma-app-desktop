import { type TAppName } from './types';

export const DEEP_LINK_SCHEME = 'xigma';
export const TAB_BAR_HEIGHT = 40;
export const IPC = {
  activateTab: 'tabs:activate',
  closeTab: 'tabs:close',
  openApp: 'tabs:open-app',
  openNewTab: 'tabs:new',
  tabsState: 'tabs:state',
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
};

export const APP_NAMES = Object.keys(APP_PORTS) as TAppName[];
