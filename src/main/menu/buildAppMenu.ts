import { app, Menu, type MenuItemConstructorOptions } from 'electron';

import { type TabManager } from '../tabs/TabManager';
import { checkForUpdatesNow } from '../updates/updates';

const IS_MAC = process.platform === 'darwin';

// Mirrors Figma desktop's menu bar: tabs and windows only, everything else lives in the apps.
export const buildAppMenu = (tabs: TabManager): void => {
  const template: MenuItemConstructorOptions[] = [
    ...(IS_MAC
      ? [
          {
            label: app.name,
            submenu: [
              { role: 'about' },
              { click: () => void checkForUpdatesNow(), label: 'Check for Updates…' },
              { type: 'separator' },
              { role: 'services' },
              { type: 'separator' },
              { role: 'hide' },
              { role: 'hideOthers' },
              { role: 'unhide' },
              { type: 'separator' },
              { role: 'quit' },
            ],
          } as MenuItemConstructorOptions,
        ]
      : []),
    {
      label: 'File',
      submenu: [
        { accelerator: 'CmdOrCtrl+T', click: () => tabs.openNewTab(), label: 'New Tab' },
        { accelerator: 'CmdOrCtrl+Shift+O', click: () => tabs.openHome(), label: 'Open File Browser' },
        { type: 'separator' },
        { accelerator: 'CmdOrCtrl+W', click: () => tabs.closeActive(), label: 'Close Tab' },
        { accelerator: 'CmdOrCtrl+Shift+T', click: () => tabs.reopenClosed(), label: 'Reopen Closed Tab' },
        ...(IS_MAC ? [] : [{ type: 'separator' } as MenuItemConstructorOptions, { role: 'quit' } as MenuItemConstructorOptions]),
      ],
    },
    { role: 'editMenu' },
    {
      label: 'View',
      submenu: [
        { accelerator: 'CmdOrCtrl+0', label: 'Actual Size', role: 'resetZoom' },
        { accelerator: 'CmdOrCtrl+=', label: 'Make Larger', role: 'zoomIn' },
        { accelerator: 'CmdOrCtrl+-', label: 'Make Smaller', role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' },
      ],
    },
    {
      label: 'Window',
      submenu: [
        { role: 'minimize' },
        { role: 'zoom' },
        { type: 'separator' },
        { accelerator: 'Ctrl+Shift+Tab', click: () => tabs.selectRelative(-1), label: 'Select Previous Tab' },
        { accelerator: 'Ctrl+Tab', click: () => tabs.selectRelative(1), label: 'Select Next Tab' },
        { accelerator: 'CmdOrCtrl+Shift+Y', click: () => tabs.showTabsMenu(), label: 'Search Tabs' },
      ],
    },
    {
      role: 'help',
      submenu: [
        {
          label: 'Troubleshooting',
          submenu: [
            { accelerator: 'Alt+CmdOrCtrl+I', click: () => tabs.toggleActiveDevTools(), label: 'Toggle Web App Developer Tools' },
            { click: () => tabs.toggleTabBarDevTools(), label: 'Toggle Tab Bar Developer Tools' },
            { type: 'separator' },
            { click: () => tabs.reloadAll(), label: 'Reload All Tabs' },
            { enabled: false, label: `Version ${app.getVersion()}` },
            ...(IS_MAC ? [] : [{ click: () => void checkForUpdatesNow(), label: 'Check for Updates…' } as MenuItemConstructorOptions]),
          ],
        },
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
};
