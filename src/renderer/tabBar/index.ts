import { type TTabsState, type TTabState } from '../../shared/types';
import { APP_LABELS } from '../shared';

const HOME_ICON =
  '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor"><path d="M2.5 7 8 2.5 13.5 7v6.5h-4v-4h-3v4h-4z"/></svg>';

const tabBar = document.getElementById('tab-bar') as HTMLElement;
const tabsRoot = document.getElementById('tabs') as HTMLElement;
const newTabButton = document.getElementById('new-tab') as HTMLButtonElement;

const getTitle = (tab: TTabState): string => {
  if (tab.kind === 'newTab') {
    return 'New tab';
  }
  return tab.title || (tab.app ? APP_LABELS[tab.app].label : 'Untitled');
};

const createCloseButton = (tab: TTabState): HTMLSpanElement => {
  const close = document.createElement('span');
  close.className = 'TabBar__close';
  close.textContent = '×';
  close.setAttribute('aria-label', 'Close tab');
  close.addEventListener('click', (event) => {
    event.stopPropagation();
    window.xigmaShell.closeTab(tab.id);
  });
  return close;
};

const fillTab = (button: HTMLButtonElement, tab: TTabState): void => {
  if (tab.kind === 'home') {
    button.classList.add('TabBar__tab--home');
    button.innerHTML = HOME_ICON;
    button.setAttribute('aria-label', 'Home');
    return;
  }
  const icon = document.createElement('span');
  icon.className = 'TabBar__icon';
  icon.style.background = tab.app ? APP_LABELS[tab.app].color : 'transparent';
  const title = document.createElement('span');
  title.className = 'TabBar__title';
  title.textContent = getTitle(tab);
  button.append(icon, title, createCloseButton(tab));
};

const createTab = (tab: TTabState, activeId: number): HTMLButtonElement => {
  const button = document.createElement('button');
  button.type = 'button';
  button.role = 'tab';
  button.className = 'TabBar__tab';
  button.classList.toggle('TabBar__tab--active', tab.id === activeId);
  button.setAttribute('aria-selected', String(tab.id === activeId));
  button.title = getTitle(tab);
  button.addEventListener('click', () => window.xigmaShell.activateTab(tab.id));
  button.addEventListener('auxclick', (event) => {
    if (event.button === 1) {
      window.xigmaShell.closeTab(tab.id);
    }
  });
  fillTab(button, tab);
  return button;
};

const render = ({ tabs, activeId, platform }: TTabsState): void => {
  tabBar.dataset.platform = platform;
  tabsRoot.replaceChildren(...tabs.map((tab) => createTab(tab, activeId)));
};

newTabButton.addEventListener('click', () => window.xigmaShell.openNewTab());
window.xigmaShell.onTabsState(render);
