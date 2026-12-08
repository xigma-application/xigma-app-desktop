import { describe, expect, it } from 'vitest';

import { type TReleaseAsset } from '../../types';
import { pickUpdate } from '../pickUpdate';

const asset = (name: string): TReleaseAsset => ({ browser_download_url: `https://example.test/${name}`, name });
const RELEASE = { assets: [asset('Xigma-mac-universal.dmg'), asset('Xigma-win-x64.exe')], tag_name: 'v0.1.2' };

describe('pickUpdate', () => {
  it('returns the installer of a newer release', () => {
    // result
    expect(pickUpdate(RELEASE, '0.1.1', 'darwin', 'arm64')).toEqual({
      name: 'Xigma-mac-universal.dmg',
      url: 'https://example.test/Xigma-mac-universal.dmg',
      version: '0.1.2',
    });
  });

  it('returns null when the release is not newer', () => {
    // result
    expect(pickUpdate(RELEASE, '0.1.2', 'darwin', 'arm64')).toBeNull();
  });

  it('returns null when the release has no installer for this machine', () => {
    // result
    expect(pickUpdate(RELEASE, '0.1.1', 'win32', 'arm64')).toBeNull();
  });
});
