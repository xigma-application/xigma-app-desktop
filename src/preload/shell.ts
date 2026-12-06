import { contextBridge, ipcRenderer } from 'electron';

import { IPC } from '../shared/constants';
import { type TXigmaShell } from '../shared/types';

const xigmaShell: TXigmaShell = {
  activateTab: (id) => ipcRenderer.send(IPC.activateTab, id),
  closeTab: (id) => ipcRenderer.send(IPC.closeTab, id),
  closeTabsMenu: () => ipcRenderer.send(IPC.closeTabsMenu),
  createFile: (kind) => ipcRenderer.send(IPC.createFile, kind),
  getRecents: () => ipcRenderer.invoke(IPC.getRecents),
  onTabsMenuOpened: (listener) => {
    ipcRenderer.on(IPC.tabsMenuOpened, () => listener());
  },
  onTabsState: (listener) => {
    ipcRenderer.on(IPC.tabsState, (_event, state) => listener(state));
  },
  openApp: (app, path) => ipcRenderer.send(IPC.openApp, app, path),
  openFile: (file) => ipcRenderer.send(IPC.openFile, file),
  openNewTab: () => ipcRenderer.send(IPC.openNewTab),
  reopenClosed: (index) => ipcRenderer.send(IPC.reopenClosed, index),
  resizeTabsMenu: (height) => ipcRenderer.send(IPC.resizeTabsMenu, height),
  toggleTabsMenu: () => ipcRenderer.send(IPC.toggleTabsMenu),
};

contextBridge.exposeInMainWorld('xigmaShell', xigmaShell);
