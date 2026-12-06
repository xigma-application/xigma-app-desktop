import { contextBridge, ipcRenderer } from 'electron';

import { IPC } from '../shared/constants';
import { type TXigmaDesktop } from '../shared/types';

// The bridge the apps feature-detect: window.xigmaDesktop exists only inside the desktop app.
const xigmaDesktop: TXigmaDesktop = {
  isDesktop: true,
  openApp: (app, path) => ipcRenderer.send(IPC.openApp, app, path),
  platform: process.platform,
};

contextBridge.exposeInMainWorld('xigmaDesktop', xigmaDesktop);
