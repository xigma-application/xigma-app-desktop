import { type TRelease, type TUpdate } from '../types';
import { getInstallerName } from './getInstallerName';
import { isNewerVersion } from './isNewerVersion';

export const pickUpdate = (release: TRelease, currentVersion: string, platform: NodeJS.Platform, arch: NodeJS.Architecture): TUpdate | null => {
  const name = getInstallerName(platform, arch);
  const asset = release.assets.find((candidate) => candidate.name === name);
  if (asset && isNewerVersion(release.tag_name, currentVersion)) {
    return { name: asset.name, url: asset.browser_download_url, version: release.tag_name.replace(/^v/, '') };
  }
  return null;
};
