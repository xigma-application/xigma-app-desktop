import { app, dialog } from 'electron';
import { autoUpdater } from 'electron-updater';

import { describeUpdateCheck, type TUpdateCheck } from './utils/describeUpdateCheck';

const CHECK_EVERY_MS = 4 * 60 * 60 * 1000;

// Updates come from the feed at XIGMA_UPDATE_URL baked in at release (electron-builder's generic provider);
// unpackaged runs (npm start) never check.
const check = async (): Promise<TUpdateCheck> => {
  try {
    const result = await autoUpdater.checkForUpdates();
    const version = result?.updateInfo.version ?? app.getVersion();
    return result?.isUpdateAvailable ? { status: 'available', version } : { status: 'upToDate', version: app.getVersion() };
  } catch {
    return { status: 'failed' };
  }
};

export const startUpdates = (): void => {
  if (app.isPackaged) {
    autoUpdater.autoInstallOnAppQuit = true;
    void check();
    setInterval(() => void check(), CHECK_EVERY_MS);
  }
};

export const checkForUpdatesNow = async (): Promise<void> => {
  const outcome: TUpdateCheck = app.isPackaged ? await check() : { status: 'upToDate', version: app.getVersion() };
  const { title, detail } = describeUpdateCheck(outcome);
  await dialog.showMessageBox({ detail, message: title, type: 'info' });
};
