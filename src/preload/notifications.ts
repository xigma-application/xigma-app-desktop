import { contextBridge, ipcRenderer } from 'electron';

import { IPC } from '../shared/constants';
import { type TXigmaNotifications } from '../shared/types';

const xigmaNotifications: TXigmaNotifications = {
  answerRequest: (notification, decision) => ipcRenderer.send(IPC.answerNotificationRequest, notification, decision),
  getNotifications: () => ipcRenderer.invoke(IPC.getNotifications),
  markRead: (ids) => ipcRenderer.send(IPC.markNotificationsRead, ids),
  onNotificationsChanged: (listener) => {
    ipcRenderer.on(IPC.notificationsChanged, (_event, state) => listener(state));
  },
  open: (notification) => ipcRenderer.send(IPC.openNotification, notification),
  openHome: () => ipcRenderer.send(IPC.openHomeFromPanel),
};

contextBridge.exposeInMainWorld('xigmaNotifications', xigmaNotifications);
