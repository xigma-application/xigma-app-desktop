import { describe, expect, it } from 'vitest';

import { getTabsMenuBounds } from '../getTabsMenuBounds';

describe('getTabsMenuBounds', () => {
  it('sits at the right edge under the tab bar on macOS', () => {
    // result
    expect(getTabsMenuBounds({ height: 900, width: 1440 }, 200, 'darwin')).toEqual({ height: 200, width: 300, x: 1132, y: 40 });
  });

  it('leaves room for the window controls on Windows', () => {
    // result
    expect(getTabsMenuBounds({ height: 900, width: 1440 }, 200, 'win32').x).toBe(992);
  });

  it('never grows past the bottom of the window', () => {
    // result
    expect(getTabsMenuBounds({ height: 300, width: 1440 }, 800, 'darwin').height).toBe(252);
  });

  it('never goes off the left edge or below zero height', () => {
    // result
    expect(getTabsMenuBounds({ height: 10, width: 100 }, 200, 'darwin')).toEqual({ height: 0, width: 300, x: 0, y: 40 });
  });
});
