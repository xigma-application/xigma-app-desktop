import { MAC_INSTALLER, WIN_INSTALLERS } from '../constants';

export const getInstallerName = (platform: NodeJS.Platform, arch: NodeJS.Architecture): string | null => {
  switch (platform) {
    case 'darwin':
      return MAC_INSTALLER;
    case 'win32':
      return WIN_INSTALLERS[arch] ?? null;
    default:
      return null;
  }
};
