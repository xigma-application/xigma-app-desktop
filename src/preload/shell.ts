import { contextBridge, ipcRenderer } from 'electron';

import { IPC } from '../shared/constants';
import { type TXigmaShell } from '../shared/types';

const xigmaShell: TXigmaShell = {
  activateTab: (id) => ipcRenderer.send(IPC.activateTab, id),
  closeTab: (id) => ipcRenderer.send(IPC.closeTab, id),
  onTabsState: (listener) => {
    ipcRenderer.on(IPC.tabsState, (_event, state) => listener(state));
  },
  openApp: (app, path) => ipcRenderer.send(IPC.openApp, app, path),
  openNewTab: () => ipcRenderer.send(IPC.openNewTab),
};

contextBridge.exposeInMainWorld('xigmaShell', xigmaShell);
