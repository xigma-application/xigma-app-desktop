import { type TSavedTab, type TSavedTabs } from '../types';
import { getUrlApp } from '../../utils/getAppUrl';

const isSavedTab = (tab: Partial<TSavedTab>): boolean => {
  switch (tab.kind) {
    case 'newTab':
      return true;
    case 'home':
    case 'app':
      return typeof tab.url === 'string' && getUrlApp(tab.url) !== null;
    default:
      return false;
  }
};

const toSavedTab = (tab: Partial<TSavedTab>): TSavedTab => ({
  kind: tab.kind as TSavedTab['kind'],
  url: tab.kind === 'newTab' ? '' : (tab.url as string),
});

// tabs.json from the last run, keeping only tabs this version can open again; Home always comes first.
export const parseSavedTabs = (json: string): TSavedTabs | null => {
  try {
    const parsed = JSON.parse(json) as Partial<TSavedTabs>;
    const tabs = (Array.isArray(parsed.tabs) ? (parsed.tabs as Partial<TSavedTab>[]) : []).filter(isSavedTab).map(toSavedTab);
    const home = tabs.find((tab) => tab.kind === 'home');
    const others = tabs.filter((tab) => tab.kind !== 'home');
    const ordered = home ? [home, ...others] : others;
    const activeIndex = typeof parsed.activeIndex === 'number' ? parsed.activeIndex : 0;
    return home ? { activeIndex: Math.min(Math.max(0, activeIndex), ordered.length - 1), tabs: ordered } : null;
  } catch {
    return null;
  }
};
