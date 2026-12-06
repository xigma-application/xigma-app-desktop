import { describe, expect, it } from 'vitest';

import { getTabTitle } from '../getTabTitle';

describe('getTabTitle', () => {
  it('names the new tab page', () => {
    // result
    expect(getTabTitle({ app: null, kind: 'newTab', title: 'ignored' })).toBe('New tab');
  });

  it('uses the page title once there is one', () => {
    // result
    expect(getTabTitle({ app: 'design', kind: 'app', title: 'Landing page' })).toBe('Landing page');
  });

  it('falls back to the app name while the page loads', () => {
    // result
    expect(getTabTitle({ app: 'jam', kind: 'app', title: '' })).toBe('Jam');
  });

  it('says Untitled when nothing is known', () => {
    // result
    expect(getTabTitle({ app: null, kind: 'app', title: '' })).toBe('Untitled');
  });
});
