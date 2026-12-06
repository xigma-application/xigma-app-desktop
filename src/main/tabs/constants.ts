import path from 'node:path';

const DIST = path.join(__dirname, '..');

export const SHELL_PRELOAD = path.join(DIST, 'preload', 'shell.js');
export const APP_PRELOAD = path.join(DIST, 'preload', 'app.js');
export const NEW_TAB_PAGE = path.join(DIST, 'renderer', 'newTab', 'index.html');
export const TAB_BAR_PAGE = path.join(DIST, 'renderer', 'tabBar', 'index.html');
export const TABS_MENU_PAGE = path.join(DIST, 'renderer', 'tabsMenu', 'index.html');
export const BACKGROUND = '#1e1e1e';
export const TRANSPARENT = '#00000000';
// A click on the tabs-list button blurs the open menu first; a toggle this soon after means "close".
export const REOPEN_GUARD_MS = 250;
