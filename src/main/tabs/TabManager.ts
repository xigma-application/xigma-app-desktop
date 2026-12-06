import { type BaseWindow, shell, type WebContents, type WebContentsView } from 'electron';

import { IPC } from '../../shared/constants';
import { isGoogleStart } from '../auth/utils/isGoogleStart';
import { type TAppName, type TTabKind, type TTabsState, type TTabState } from '../../shared/types';
import { APP_PRELOAD, NEW_TAB_PAGE, SHELL_PRELOAD, TAB_BAR_PAGE } from './constants';
import { createView } from './createView';
import { saveTabs } from './session/tabsStore';
import { type TSavedTabs } from './session/types';
import { TabsMenu } from './TabsMenu';
import { getAppUrl, getUrlApp } from './utils/getAppUrl';
import { getNextActiveId } from './utils/getNextActiveId';
import { getRecentlyClosed } from './utils/getRecentlyClosed';
import { getTabBarBounds, getTabViewBounds } from './utils/getTabViewBounds';
import { opensInNewTab } from './utils/opensInNewTab';

type TTab = TTabState & { view: WebContentsView; url: string };

type TClosedTab = { kind: TTabKind; app: TAppName | null; title: string; url: string };

// One window: the tab bar view on top and one view per tab below it, as in Figma desktop.
export class TabManager {
  private readonly tabBar = createView(SHELL_PRELOAD);
  private readonly tabsMenu: TabsMenu;
  private tabs: TTab[] = [];
  private closed: TClosedTab[] = [];
  private activeId = -1;
  private nextId = 1;

  constructor(
    private readonly window: BaseWindow,
    private readonly onGoogleStart: (url: string) => void,
  ) {
    this.window.contentView.addChildView(this.tabBar);
    this.tabBar.webContents.loadFile(TAB_BAR_PAGE);
    this.tabBar.webContents.on('did-finish-load', () => this.publish());
    this.tabsMenu = new TabsMenu(window, () => this.publish());
    this.window.on('resize', () => this.layout());
    this.layout();
  }

  openHome(): void {
    const home = this.tabs.find((tab) => tab.kind === 'home');
    if (home) {
      this.activate(home.id);
      return;
    }
    this.add('home', 'files', getAppUrl('files'));
  }

  // The tabs of the last run, in their order, on the pages they were on.
  restore({ tabs, activeIndex }: TSavedTabs): void {
    tabs.forEach(({ kind, url }) => this.add(kind, kind === 'newTab' ? null : getUrlApp(url), kind === 'newTab' ? NEW_TAB_PAGE : url));
    this.activate(this.tabs[activeIndex]?.id ?? this.activeId);
  }

  openNewTab(): void {
    this.add('newTab', null, NEW_TAB_PAGE);
  }

  // A url of one of the apps (e.g. from a notification) in a new tab.
  openUrl(url: string): void {
    const app = getUrlApp(url);
    if (app) {
      this.add('app', app, url);
    }
  }

  openApp(app: TAppName, appPath?: string): void {
    this.add('app', app, getAppUrl(app, appPath));
  }

  activate(id: number): void {
    const tab = this.tabs.find((candidate) => candidate.id === id);
    if (tab) {
      this.activeId = id;
      this.window.contentView.addChildView(tab.view);
      this.window.contentView.addChildView(this.tabBar);
      this.layout();
      this.focusActive(tab);
      this.publish();
    }
  }

  close(id: number): void {
    const tab = this.tabs.find((candidate) => candidate.id === id);
    if (tab && tab.kind !== 'home') {
      this.activeId = getNextActiveId(
        this.tabs.map((candidate) => candidate.id),
        id,
        this.activeId,
      );
      this.closed.push({ app: tab.app, kind: tab.kind, title: tab.title, url: tab.view.webContents.getURL() || tab.url });
      this.remove(tab);
      this.activate(this.activeId);
    }
  }

  // The new tab page turns into the file picked on it, in the same place, as in Figma. It needs another
  // view because the app tabs get a different preload, and it doesn't go to "Recently closed".
  replaceTab(sender: WebContents, url: string): void {
    const tab = this.tabs.find((candidate) => candidate.view.webContents === sender);
    const app = getUrlApp(url);
    if (tab && app) {
      this.add('app', app, url, this.tabs.indexOf(tab));
      this.remove(tab);
      this.publish();
    }
  }

  // Reads the Home tab's localStorage, e.g. the team picked in the files app.
  async readHomeStorage(key: string): Promise<string | null> {
    const home = this.tabs.find((tab) => tab.kind === 'home');
    const value: unknown = await home?.view.webContents.executeJavaScript(`localStorage.getItem(${JSON.stringify(key)})`).catch(() => null);
    return typeof value === 'string' ? value : null;
  }

  closeActive(): void {
    this.close(this.activeId);
  }

  // The newest closed tab by default, or the one at a stack index picked in the tabs menu.
  reopenClosed(index = this.closed.length - 1): void {
    const [entry] = this.closed.splice(index, 1);
    if (entry) {
      this.add(entry.kind, entry.app, entry.url);
    }
  }

  toggleTabsMenu(): void {
    this.tabsMenu.toggle();
  }

  showTabsMenu(): void {
    this.tabsMenu.show();
  }

  closeTabsMenu(): void {
    this.tabsMenu.close();
  }

  resizeTabsMenu(contentHeight: number): void {
    this.tabsMenu.resize(contentHeight);
  }

  selectRelative(step: number): void {
    const index = this.tabs.findIndex((tab) => tab.id === this.activeId);
    const next = this.tabs[(index + step + this.tabs.length) % this.tabs.length];
    if (next) {
      this.activate(next.id);
    }
  }

  reloadAll(): void {
    this.tabs.forEach((tab) => tab.view.webContents.reload());
  }

  toggleActiveDevTools(): void {
    this.tabs.find((tab) => tab.id === this.activeId)?.view.webContents.toggleDevTools();
  }

  toggleTabBarDevTools(): void {
    this.tabBar.webContents.toggleDevTools();
  }

  private add(kind: TTabKind, app: TAppName | null, url: string, index = this.tabs.length): void {
    const view = createView(kind === 'newTab' ? SHELL_PRELOAD : APP_PRELOAD);
    const tab: TTab = { app, id: this.nextId++, isLoading: true, kind, title: '', url, view };
    this.tabs.splice(index, 0, tab);
    this.watch(tab);
    if (url.endsWith('.html') && !getUrlApp(url)) {
      view.webContents.loadFile(url);
    } else {
      view.webContents.loadURL(url);
    }
    this.activate(tab.id);
  }

  private remove(tab: TTab): void {
    this.tabs = this.tabs.filter((candidate) => candidate !== tab);
    this.window.contentView.removeChildView(tab.view);
    tab.view.webContents.close();
  }

  private watch(tab: TTab): void {
    const { webContents } = tab.view;
    webContents.on('page-title-updated', (_event, title) => this.update(tab, { title }));
    webContents.on('did-start-loading', () => this.update(tab, { isLoading: true }));
    webContents.on('did-stop-loading', () => this.update(tab, { isLoading: false }));
    webContents.setWindowOpenHandler(({ url }) => {
      this.openExternalOrApp(url);
      return { action: 'deny' };
    });
    webContents.on('will-navigate', (event, url) => {
      if (isGoogleStart(url) || opensInNewTab(tab.app, url)) {
        event.preventDefault();
        this.openExternalOrApp(url);
      }
    });
    webContents.on('did-navigate', (_event, url) => this.update(tab, { app: getUrlApp(url) ?? tab.app }));
  }

  private openExternalOrApp(url: string): void {
    if (isGoogleStart(url)) {
      this.onGoogleStart(url);
      return;
    }
    const app = getUrlApp(url);
    if (app) {
      const { pathname, search, hash } = new URL(url);
      this.openApp(app, `${pathname}${search}${hash}`);
      return;
    }
    if (url.startsWith('https://') || url.startsWith('http://')) {
      shell.openExternal(url);
    }
  }

  // While the tabs menu is open it keeps focus and stays on top, so closing tabs from it leaves it open.
  private focusActive(tab: TTab): void {
    if (this.tabsMenu.open) {
      this.tabsMenu.show();
      return;
    }
    tab.view.webContents.focus();
  }

  private update(tab: TTab, patch: Partial<TTabState>): void {
    Object.assign(tab, patch);
    this.publish();
  }

  private layout(): void {
    const [width, height] = this.window.getContentSize();
    this.tabBar.setBounds(getTabBarBounds({ height, width }));
    this.tabs.forEach((tab) => {
      tab.view.setVisible(tab.id === this.activeId);
      tab.view.setBounds(getTabViewBounds({ height, width }));
    });
    this.tabsMenu.layout();
  }

  private publish(): void {
    const state: TTabsState = {
      activeId: this.activeId,
      closed: getRecentlyClosed(this.closed),
      isTabsMenuOpen: this.tabsMenu.open,
      platform: process.platform,
      tabs: this.tabs.map(({ app, id, isLoading, kind, title }) => ({ app, id, isLoading, kind, title })),
    };
    this.tabBar.webContents.send(IPC.tabsState, state);
    this.tabsMenu.publish(state);
    this.save();
  }

  private save(): void {
    if (this.tabs.length > 0) {
      saveTabs({
        activeIndex: Math.max(
          0,
          this.tabs.findIndex((tab) => tab.id === this.activeId),
        ),
        tabs: this.tabs.map((tab) => ({ kind: tab.kind, url: tab.kind === 'newTab' ? '' : tab.view.webContents.getURL() || tab.url })),
      });
    }
  }
}
