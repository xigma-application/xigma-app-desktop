import { PANEL_GAP, PANEL_HEIGHT, PANEL_WIDTH, SCREEN_MARGIN } from '../constants';

type TRect = { x: number; y: number; width: number; height: number };

// Under the menu bar icon, centred on it, kept inside the screen's work area (Windows: above a bottom taskbar).
export const getPanelBounds = (tray: TRect, workArea: TRect): TRect => {
  const minX = workArea.x + SCREEN_MARGIN;
  const maxX = workArea.x + workArea.width - PANEL_WIDTH - SCREEN_MARGIN;
  const x = Math.round(Math.min(Math.max(tray.x + tray.width / 2 - PANEL_WIDTH / 2, minX), maxX));
  const isTrayAtBottom = tray.y > workArea.y + workArea.height / 2;
  const y = isTrayAtBottom
    ? workArea.y + workArea.height - PANEL_HEIGHT - PANEL_GAP
    : Math.max(tray.y + tray.height, workArea.y) + PANEL_GAP;
  return { height: PANEL_HEIGHT, width: PANEL_WIDTH, x, y: Math.round(y) };
};
