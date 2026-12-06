import path from 'node:path';
import { type BaseWindow, shell, WebContentsView } from 'electron';

import { IPC } from '../../shared/constants';
import { type TAppName, type TTabKind, type TTabsState, type TTabState } from '../../shared/types';
import { getAppUrl, getUrlApp } from './utils/getAppUrl';
import { getNextActiveId } from './utils/getNextActiveId';
import { opensInNewTab } from './utils/opensInNewTab';
import { getTabBarBounds, getTabViewBounds } from './utils/getTabViewBounds';

type TTab = TTabState & { view: WebContentsView; url: string };

type TClosedTab = { kind: TTabKind; app: TAppName | null; url: string };

const DIST = path.join(__dirname, '..');
const SHELL_PRELOAD = path.join(DIST, 'preload', 'shell.js');
const APP_PRELOAD = path.join(DIST, 'preload', 'app.js');
const NEW_TAB_PAGE = path.join(DIST, 'renderer', 'newTab', 'index.html');
const TAB_BAR_PAGE = path.join(DIST, 'renderer', 'tabBar', 'index.html');
const BACKGROUND = '#1e1e1e';

const createView = (preload: string): WebContentsView => {
  const view = new WebContentsView({ webPreferences: { contextIsolation: true, nodeIntegration: false, preload, sandbox: true } });
  view.setBackgroundColor(BACKGROUND);
  return view;
};

// One window: the tab bar view on top and one view per tab below it, as in Figma desktop.
export class TabManager {
  private readonly tabBar = createView(SHELL_PRELOAD);
  private tabs: TTab[] = [];
  private closed: TClosedTab[] = [];
  private activeId = -1;
  private nextId = 1;

  constructor(private readonly window: BaseWindow) {
    this.window.contentView.addChildView(this.tabBar);
    this.tabBar.webContents.loadFile(TAB_BAR_PAGE);
    this.tabBar.webContents.on('did-finish-load', () => this.publish());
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

  openNewTab(): void {
    this.add('newTab', null, NEW_TAB_PAGE);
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
      tab.view.webContents.focus();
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
      this.tabs = this.tabs.filter((candidate) => candidate.id !== id);
      this.closed.push({ app: tab.app, kind: tab.kind, url: tab.view.webContents.getURL() || tab.url });
      this.window.contentView.removeChildView(tab.view);
      tab.view.webContents.close();
      this.activate(this.activeId);
    }
  }

  closeActive(): void {
    this.close(this.activeId);
  }

  reopenClosed(): void {
    const last = this.closed.pop();
    if (last) {
      this.add(last.kind, last.app, last.url);
    }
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

  private add(kind: TTabKind, app: TAppName | null, url: string): void {
    const view = createView(kind === 'newTab' ? SHELL_PRELOAD : APP_PRELOAD);
    const tab: TTab = { app, id: this.nextId++, isLoading: true, kind, title: '', url, view };
    this.tabs.push(tab);
    this.watch(tab);
    if (url.endsWith('.html') && !getUrlApp(url)) {
      view.webContents.loadFile(url);
    } else {
      view.webContents.loadURL(url);
    }
    this.activate(tab.id);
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
      if (opensInNewTab(tab.app, url)) {
        event.preventDefault();
        this.openExternalOrApp(url);
      }
    });
    webContents.on('did-navigate', (_event, url) => this.update(tab, { app: getUrlApp(url) ?? tab.app }));
  }

  private openExternalOrApp(url: string): void {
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
  }

  private publish(): void {
    const state: TTabsState = {
      activeId: this.activeId,
      platform: process.platform,
      tabs: this.tabs.map(({ app, id, isLoading, kind, title }) => ({ app, id, isLoading, kind, title })),
    };
    this.tabBar.webContents.send(IPC.tabsState, state);
  }
}
