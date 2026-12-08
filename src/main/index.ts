import path from 'node:path';
import { app, BaseWindow, ipcMain, type WebContents } from 'electron';

import { DEEP_LINK_SCHEME, IPC } from '../shared/constants';
import { type TNotification, type TRequestDecision } from '../shared/notifications/types';
import { type TAppName, type TFileKind, type TRecentFile } from '../shared/types';
import { GoogleSignIn } from './auth/GoogleSignIn';
import { parseAuthCallback } from './auth/utils/parseAuthCallback';
import { parseDeepLink } from './deepLink/utils/parseDeepLink';
import { TEAM_STORAGE_KEY } from './files/constants';
import { createFile, fetchRecents } from './files/filesApi';
import { getFileUrl } from './files/utils/getFileUrl';
import { buildAppMenu } from './menu/buildAppMenu';
import { NotificationsTray } from './notifications/NotificationsTray';
import { handlePermissions } from './permissions/handlePermissions';
import { loadSettings, saveSettings } from './settings/settingsStore';
import { startAppServers } from './server/startAppServers';
import { loadTabs } from './tabs/session/tabsStore';
import { TabManager } from './tabs/TabManager';
import { Updater } from './updates/Updater';

const APPS_ROOT = app.isPackaged ? path.join(process.resourcesPath, 'apps') : path.join(__dirname, '..', '..', 'resources', 'apps');

let tabs: TabManager | null = null;
const pendingLinks: string[] = [];

const bringWindowForward = (): void => {
  app.focus({ steal: true });
  BaseWindow.getAllWindows()[0]?.focus();
};

const notificationsTray = new NotificationsTray({
  openHome: (): void => {
    bringWindowForward();
    tabs?.openHome();
  },
  openUrl: (url): void => {
    bringWindowForward();
    tabs?.openUrl(url);
  },
});

const setShowInMenuBar = (isShown: boolean): void => {
  saveSettings({ ...loadSettings(), showInMenuBar: isShown });
  if (isShown) {
    notificationsTray.show();
    return;
  }
  notificationsTray.hide();
};

const finishSignIn = (): void => {
  BaseWindow.getAllWindows()[0]?.focus();
  tabs?.reloadAll();
  void notificationsTray.refresh();
};

const googleSignIn = new GoogleSignIn(finishSignIn);
const updater = new Updater(() => BaseWindow.getAllWindows()[0]);

// xigma://auth carries the Google sign-in back from the browser; any other xigma:// link opens an app.
const openDeepLink = (link: string): void => {
  const code = parseAuthCallback(link);
  if (code) {
    void googleSignIn.finish(code);
    return;
  }
  const target = parseDeepLink(link);
  if (target && tabs) {
    tabs.openApp(target.app, target.path);
  }
};

const queueOrOpenLink = (link: string): void => {
  if (tabs) {
    openDeepLink(link);
    return;
  }
  pendingLinks.push(link);
};

const openStartTabs = async (manager: TabManager): Promise<void> => {
  const saved = await loadTabs();
  if (saved) {
    manager.restore(saved);
    return;
  }
  manager.openHome();
};

const createMainWindow = async (): Promise<void> => {
  const window = new BaseWindow({
    backgroundColor: '#1e1e1e',
    height: 900,
    minHeight: 500,
    minWidth: 800,
    titleBarOverlay: process.platform === 'darwin' ? false : { color: '#2c2c2c', height: 40, symbolColor: '#ffffff' },
    titleBarStyle: 'hidden',
    trafficLightPosition: { x: 14, y: 13 },
    width: 1440,
  });
  tabs = new TabManager(window, (url) => googleSignIn.start(url));
  buildAppMenu(tabs, {
    onCheckForUpdates: () => void updater.check(true),
    onShowInMenuBarChange: setShowInMenuBar,
    showInMenuBar: loadSettings().showInMenuBar,
  });
  await openStartTabs(tabs);
  pendingLinks.splice(0).forEach(openDeepLink);
  window.on('closed', () => {
    tabs = null;
  });
};

const createAndOpenFile = async (sender: WebContents, kind: TFileKind): Promise<void> => {
  const file = tabs ? await createFile(kind, await tabs.readHomeStorage(TEAM_STORAGE_KEY)) : null;
  if (file && tabs) {
    tabs.replaceTab(sender, getFileUrl(file));
  }
};

const registerIpc = (): void => {
  ipcMain.on(IPC.activateTab, (_event, id: number) => tabs?.activate(id));
  ipcMain.on(IPC.closeTab, (_event, id: number) => tabs?.close(id));
  ipcMain.on(IPC.openNewTab, () => tabs?.openNewTab());
  ipcMain.on(IPC.openApp, (_event, target: TAppName, appPath?: string) => tabs?.openApp(target, appPath));
  ipcMain.on(IPC.reopenClosed, (_event, index: number) => tabs?.reopenClosed(index));
  ipcMain.on(IPC.toggleTabsMenu, () => tabs?.toggleTabsMenu());
  ipcMain.on(IPC.closeTabsMenu, () => tabs?.closeTabsMenu());
  ipcMain.on(IPC.resizeTabsMenu, (_event, height: number) => tabs?.resizeTabsMenu(height));
  ipcMain.handle(IPC.getRecents, () => fetchRecents());
  ipcMain.handle(IPC.getNotifications, () => notificationsTray.refresh());
  ipcMain.on(IPC.markNotificationsRead, (_event, ids?: string[]) => notificationsTray.markRead(ids));
  ipcMain.on(IPC.answerNotificationRequest, (_event, notification: TNotification, decision: TRequestDecision) =>
    notificationsTray.answer(notification, decision),
  );
  ipcMain.on(IPC.openNotification, (_event, notification: TNotification) => notificationsTray.open(notification));
  ipcMain.on(IPC.openHomeFromPanel, () => notificationsTray.openHome());
  ipcMain.on(IPC.openFile, (event, file: TRecentFile) => tabs?.replaceTab(event.sender, getFileUrl(file)));
  ipcMain.on(IPC.createFile, (event, kind: TFileKind) => createAndOpenFile(event.sender, kind));
};

const focusOrCreateWindow = (): void => {
  const [window] = BaseWindow.getAllWindows();
  if (window) {
    window.focus();
    return;
  }
  void createMainWindow();
};

// Unpackaged (npm start) the OS must launch Electron with this app's folder, or xigma:// opens a bare Electron.
const registerProtocolClient = (): void => {
  if (process.defaultApp && process.argv[1]) {
    app.setAsDefaultProtocolClient(DEEP_LINK_SCHEME, process.execPath, [path.resolve(process.argv[1])]);
    return;
  }
  app.setAsDefaultProtocolClient(DEEP_LINK_SCHEME);
};

const startApp = async (): Promise<void> => {
  await startAppServers(APPS_ROOT);
  handlePermissions();
  registerIpc();
  await createMainWindow();
  if (loadSettings().showInMenuBar) {
    notificationsTray.show();
  }
  updater.start();
};

if (app.requestSingleInstanceLock()) {
  registerProtocolClient();
  process.argv.filter((arg) => arg.startsWith(`${DEEP_LINK_SCHEME}://`)).forEach(queueOrOpenLink);
  app.on('open-url', (event, link) => {
    event.preventDefault();
    queueOrOpenLink(link);
  });
  app.on('second-instance', (_event, argv) => {
    focusOrCreateWindow();
    argv.filter((arg) => arg.startsWith(`${DEEP_LINK_SCHEME}://`)).forEach(queueOrOpenLink);
  });
  app.on('activate', focusOrCreateWindow);
  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });
  app.whenReady().then(startApp);
} else {
  app.quit();
}
