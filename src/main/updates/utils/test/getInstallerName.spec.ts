import { describe, expect, it } from 'vitest';

import { getInstallerName } from '../getInstallerName';

describe('getInstallerName', () => {
  it('picks the universal dmg on macOS', () => {
    // result
    expect(getInstallerName('darwin', 'arm64')).toBe('Xigma-mac-universal.dmg');
  });

  it('picks the Windows installer for the architecture', () => {
    // result
    expect(getInstallerName('win32', 'x64')).toBe('Xigma-win-x64.exe');
    expect(getInstallerName('win32', 'arm64')).toBe('Xigma-win-arm64.exe');
  });

  it('has nothing for other platforms and architectures', () => {
    // result
    expect(getInstallerName('linux', 'x64')).toBeNull();
    expect(getInstallerName('win32', 'ia32')).toBeNull();
  });
});
