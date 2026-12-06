import { type TAppName, type TClosedTabState, type TTabsState, type TTabState } from '../../shared/types';
import { APP_LABELS, HOME_ICON } from '../shared';
import { getShortcutLabel } from '../utils/getShortcutLabel';
import { getTabTitle } from '../utils/getTabTitle';
import { matchesQuery } from '../utils/matchesQuery';

const menu = document.getElementById('menu') as HTMLElement;
const search = document.getElementById('search') as HTMLInputElement;
const searchShortcut = document.getElementById('search-shortcut') as HTMLElement;
const openSection = document.getElementById('open-section') as HTMLElement;
const openList = document.getElementById('open-list') as HTMLElement;
const closedSection = document.getElementById('closed-section') as HTMLElement;
const closedList = document.getElementById('closed-list') as HTMLElement;
const empty = document.getElementById('empty') as HTMLElement;

// The panel's 1px border on each side, which scrollHeight leaves out.
const BORDERS = 2;

let state: TTabsState | null = null;

const createIcon = (isHome: boolean, app: TAppName | null): HTMLElement => {
  const icon = document.createElement('span');
  icon.className = 'TabsMenu__icon';
  if (isHome) {
    icon.innerHTML = HOME_ICON;
    return icon;
  }
  icon.style.background = app ? APP_LABELS[app].color : 'transparent';
  return icon;
};

const createRow = (title: string, icon: HTMLElement, onPick: () => void): HTMLButtonElement => {
  const row = document.createElement('button');
  row.type = 'button';
  row.className = 'TabsMenu__row';
  const label = document.createElement('span');
  label.className = 'TabsMenu__title';
  label.textContent = title;
  row.append(icon, label);
  row.addEventListener('click', onPick);
  return row;
};

const createCloseButton = (tab: TTabState): HTMLSpanElement => {
  const close = document.createElement('span');
  close.className = 'TabsMenu__close';
  close.textContent = '×';
  close.setAttribute('aria-label', 'Close tab');
  close.addEventListener('click', (event) => {
    event.stopPropagation();
    window.xigmaShell.closeTab(tab.id);
  });
  return close;
};

const pickOpenTab = (tab: TTabState): void => {
  window.xigmaShell.activateTab(tab.id);
  window.xigmaShell.closeTabsMenu();
};

const pickClosedTab = (closed: TClosedTabState): void => {
  window.xigmaShell.reopenClosed(closed.index);
  window.xigmaShell.closeTabsMenu();
};

const createOpenRow = (tab: TTabState, activeId: number): HTMLButtonElement => {
  const row = createRow(getTabTitle(tab), createIcon(tab.kind === 'home', tab.app), () => pickOpenTab(tab));
  row.classList.toggle('TabsMenu__row--active', tab.id === activeId);
  if (tab.kind !== 'home') {
    row.append(createCloseButton(tab));
  }
  return row;
};

// Only the newest closed tab gets the reopen shortcut, as in Figma.
const createClosedRow = (closed: TClosedTabState, isNewest: boolean, platform: NodeJS.Platform): HTMLButtonElement => {
  const row = createRow(getTabTitle(closed), createIcon(closed.kind === 'home', closed.app), () => pickClosedTab(closed));
  if (isNewest) {
    const shortcut = document.createElement('kbd');
    shortcut.className = 'TabsMenu__row-shortcut';
    shortcut.textContent = getShortcutLabel(platform, 'T');
    row.append(shortcut);
  }
  return row;
};

const render = (): void => {
  if (state) {
    const { tabs, activeId, closed, platform } = state;
    const query = search.value;
    const openRows = tabs.filter((tab) => matchesQuery(getTabTitle(tab), query)).map((tab) => createOpenRow(tab, activeId));
    const closedRows = closed
      .filter((tab) => matchesQuery(getTabTitle(tab), query))
      .map((tab) => createClosedRow(tab, tab.index === closed[0]?.index, platform));
    searchShortcut.textContent = getShortcutLabel(platform, 'Y');
    openList.replaceChildren(...openRows);
    closedList.replaceChildren(...closedRows);
    openSection.hidden = openRows.length === 0;
    closedSection.hidden = closedRows.length === 0;
    empty.hidden = openRows.length + closedRows.length > 0;
    // The full content height, not the box: the view is only as tall as what was reported last.
    window.xigmaShell.resizeTabsMenu(menu.scrollHeight + BORDERS);
  }
};

const handleKeyDown = (event: KeyboardEvent): void => {
  switch (event.key) {
    case 'Escape':
      window.xigmaShell.closeTabsMenu();
      break;
    case 'Enter':
      menu.querySelector<HTMLButtonElement>('.TabsMenu__row')?.click();
      break;
    default:
      break;
  }
};

const resetOnOpen = (): void => {
  search.value = '';
  render();
  search.focus();
};

search.addEventListener('input', render);
document.addEventListener('keydown', handleKeyDown);
window.xigmaShell.onTabsMenuOpened(resetOnOpen);
window.xigmaShell.onTabsState((next) => {
  state = next;
  render();
});
