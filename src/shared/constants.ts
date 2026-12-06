import { type TAppName } from './types';

export const APP_SCHEME = 'xigma-app';
export const DEEP_LINK_SCHEME = 'xigma';
export const TAB_BAR_HEIGHT = 40;
export const APP_NAMES: TAppName[] = ['files', 'design', 'jam', 'slides', 'site', 'buzz', 'make', 'spec'];
export const IPC = {
  activateTab: 'tabs:activate',
  closeTab: 'tabs:close',
  openApp: 'tabs:open-app',
  openNewTab: 'tabs:new',
  tabsState: 'tabs:state',
} as const;
