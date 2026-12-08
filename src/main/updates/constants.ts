export const LATEST_RELEASE_URL = 'https://api.github.com/repos/xigma-application/xigma-app-desktop/releases/latest';
export const FIRST_CHECK_DELAY_MS = 10 * 1000;
export const CHECK_EVERY_MS = 60 * 60 * 1000;
export const UPDATES_FOLDER = 'xigma-updates';
export const MAC_INSTALLER = 'Xigma-mac-universal.dmg';
export const WIN_INSTALLERS: Partial<Record<NodeJS.Architecture, string>> = { arm64: 'Xigma-win-arm64.exe', x64: 'Xigma-win-x64.exe' };
