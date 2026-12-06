import { describe, expect, it } from 'vitest';

import { getTabBarBounds, getTabViewBounds } from '../getTabViewBounds';

describe('getTabViewBounds', () => {
  it('puts the tab bar across the top', () => {
    // result
    expect(getTabBarBounds({ height: 800, width: 1200 })).toEqual({ height: 40, width: 1200, x: 0, y: 0 });
  });

  it('fills the window below the tab bar', () => {
    // result
    expect(getTabViewBounds({ height: 800, width: 1200 })).toEqual({ height: 760, width: 1200, x: 0, y: 40 });
  });

  it('never gives a negative height', () => {
    // result
    expect(getTabViewBounds({ height: 20, width: 300 }).height).toBe(0);
  });
});
