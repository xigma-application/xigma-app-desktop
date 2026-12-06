import { TAB_BAR_HEIGHT, TABS_MENU_WIDTH } from '../../../shared/constants';

type TSize = { width: number; height: number };

type TBounds = { height: number; width: number; x: number; y: number };

const EDGE_GAP = 8;
// Windows and Linux draw the window controls over the right end of the tab bar.
const WINDOW_CONTROLS_WIDTH = 140;

// Right-aligned under the tabs-list button, as tall as its content but never past the window.
export const getTabsMenuBounds = ({ width, height }: TSize, contentHeight: number, platform: NodeJS.Platform): TBounds => {
  const rightInset = platform === 'darwin' ? EDGE_GAP : WINDOW_CONTROLS_WIDTH + EDGE_GAP;
  const maxHeight = Math.max(0, height - TAB_BAR_HEIGHT - EDGE_GAP);
  return {
    height: Math.min(contentHeight, maxHeight),
    width: TABS_MENU_WIDTH,
    x: Math.max(0, width - TABS_MENU_WIDTH - rightInset),
    y: TAB_BAR_HEIGHT,
  };
};
