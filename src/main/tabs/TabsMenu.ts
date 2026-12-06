import { type BaseWindow } from 'electron';

import { IPC } from '../../shared/constants';
import { type TTabsState } from '../../shared/types';
import { REOPEN_GUARD_MS, SHELL_PRELOAD, TABS_MENU_PAGE, TRANSPARENT } from './constants';
import { createView } from './createView';
import { getTabsMenuBounds } from './utils/getTabsMenuBounds';

// The tabs list at the right of the tab bar: a view laid over the tab content, as in Figma desktop.
export class TabsMenu {
  private readonly view = createView(SHELL_PRELOAD, TRANSPARENT);
  private isOpen = false;
  private closedAt = 0;
  private contentHeight = 0;

  constructor(
    private readonly window: BaseWindow,
    private readonly onChange: () => void,
  ) {
    this.view.webContents.loadFile(TABS_MENU_PAGE);
    this.view.webContents.on('did-finish-load', () => this.onChange());
    this.view.webContents.on('blur', () => this.close());
  }

  get open(): boolean {
    return this.isOpen;
  }

  toggle(): void {
    const isClosingClick = Date.now() - this.closedAt < REOPEN_GUARD_MS;
    if (this.isOpen || isClosingClick) {
      this.close();
      return;
    }
    this.show();
  }

  show(): void {
    this.isOpen = true;
    this.window.contentView.addChildView(this.view);
    this.layout();
    this.view.webContents.focus();
    this.view.webContents.send(IPC.tabsMenuOpened);
    this.onChange();
  }

  close(): void {
    if (this.isOpen) {
      this.isOpen = false;
      this.closedAt = Date.now();
      this.window.contentView.removeChildView(this.view);
      this.onChange();
    }
  }

  resize(contentHeight: number): void {
    this.contentHeight = contentHeight;
    this.layout();
  }

  layout(): void {
    const [width, height] = this.window.getContentSize();
    this.view.setBounds(getTabsMenuBounds({ height, width }, this.contentHeight, process.platform));
  }

  publish(state: TTabsState): void {
    this.view.webContents.send(IPC.tabsState, state);
  }
}
