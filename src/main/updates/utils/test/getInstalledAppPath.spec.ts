import { describe, expect, it } from 'vitest';

import { getInstalledAppPath } from '../getInstalledAppPath';

describe('getInstalledAppPath', () => {
  it('finds the app bundle around the executable', () => {
    // result
    expect(getInstalledAppPath('/Applications/Xigma.app/Contents/MacOS/Xigma')).toBe('/Applications/Xigma.app');
  });

  it('returns null outside an app bundle', () => {
    // result
    expect(getInstalledAppPath('/usr/local/bin/electron')).toBeNull();
  });
});
