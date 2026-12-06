export type TAppName = 'auth' | 'files' | 'design' | 'jam' | 'slides' | 'site' | 'buzz' | 'make' | 'spec';

export type TTabKind = 'home' | 'newTab' | 'app';

export type TTabState = {
  id: number;
  kind: TTabKind;
  app: TAppName | null;
  title: string;
  isLoading: boolean;
};

export type TTabsState = {
  tabs: TTabState[];
  activeId: number;
  platform: NodeJS.Platform;
};

// Exposed to the tab bar and the new tab page as window.xigmaShell.
export type TXigmaShell = {
  onTabsState: (listener: (state: TTabsState) => void) => void;
  activateTab: (id: number) => void;
  closeTab: (id: number) => void;
  openNewTab: () => void;
  openApp: (app: TAppName, path?: string) => void;
};

// Exposed to every app tab as window.xigmaDesktop.
export type TXigmaDesktop = {
  isDesktop: true;
  platform: NodeJS.Platform;
  openApp: (app: TAppName, path?: string) => void;
};
