import { type TTabsState, type TTabState } from '../../shared/types';
import { APP_LABELS, HOME_ICON, TABS_LIST_ICON } from '../shared';
import { getTabTitle } from '../utils/getTabTitle';

const tabBar = document.getElementById('tab-bar') as HTMLElement;
const tabsRoot = document.getElementById('tabs') as HTMLElement;
const newTabButton = document.getElementById('new-tab') as HTMLButtonElement;
const tabsListButton = document.getElementById('tabs-list') as HTMLButtonElement;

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
  title.textContent = getTabTitle(tab);
  button.append(icon, title, createCloseButton(tab));
};

const createTab = (tab: TTabState, activeId: number): HTMLButtonElement => {
  const button = document.createElement('button');
  button.type = 'button';
  button.role = 'tab';
  button.className = 'TabBar__tab';
  button.classList.toggle('TabBar__tab--active', tab.id === activeId);
  button.setAttribute('aria-selected', String(tab.id === activeId));
  button.title = getTabTitle(tab);
  button.addEventListener('click', () => window.xigmaShell.activateTab(tab.id));
  button.addEventListener('auxclick', (event) => {
    if (event.button === 1) {
      window.xigmaShell.closeTab(tab.id);
    }
  });
  fillTab(button, tab);
  return button;
};

const render = ({ tabs, activeId, platform, isTabsMenuOpen }: TTabsState): void => {
  tabBar.dataset.platform = platform;
  tabsRoot.replaceChildren(...tabs.map((tab) => createTab(tab, activeId)));
  tabsListButton.classList.toggle('TabBar__tabs-list--open', isTabsMenuOpen);
  tabsListButton.setAttribute('aria-expanded', String(isTabsMenuOpen));
};

tabsListButton.innerHTML = TABS_LIST_ICON;
tabsListButton.addEventListener('click', () => window.xigmaShell.toggleTabsMenu());
newTabButton.addEventListener('click', () => window.xigmaShell.openNewTab());
window.xigmaShell.onTabsState(render);
