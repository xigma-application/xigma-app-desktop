import { describe, expect, it } from 'vitest';

import { getPanelBounds } from '../getPanelBounds';

const SCREEN = { height: 1415, width: 2560, x: 0, y: 25 };

describe('getPanelBounds', () => {
  it('hangs under the menu bar icon, centred on it', () => {
    // result
    expect(getPanelBounds({ height: 24, width: 30, x: 1600, y: 0 }, SCREEN)).toEqual({ height: 560, width: 400, x: 1415, y: 31 });
  });

  it('stays inside the right edge of the screen', () => {
    // result
    expect(getPanelBounds({ height: 24, width: 30, x: 2530, y: 0 }, SCREEN).x).toBe(2152);
  });

  it('stays inside the left edge of the screen', () => {
    // result
    expect(getPanelBounds({ height: 24, width: 30, x: 10, y: 0 }, SCREEN).x).toBe(8);
  });

  it('opens above a taskbar at the bottom of the screen', () => {
    // result
    expect(getPanelBounds({ height: 40, width: 40, x: 1800, y: 1400 }, { height: 1400, width: 2560, x: 0, y: 0 }).y).toBe(834);
  });
});
