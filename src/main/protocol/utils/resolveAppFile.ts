import path from 'node:path';

import { APP_NAMES } from '../../../shared/constants';
import { type TAppName } from '../../../shared/types';

export type TAppFileRequest = {
  app: TAppName;
  filePath: string;
  indexPath: string;
};

const isAppName = (host: string): host is TAppName => APP_NAMES.includes(host as TAppName);

// xigma-app://design/assets/index.js -> <appsRoot>/design/assets/index.js
// Paths that leave the app's folder are rejected; SPA routes fall back to index.html in the caller.
export const resolveAppFile = (url: string, appsRoot: string): TAppFileRequest | null => {
  const { host, pathname } = new URL(url);
  if (isAppName(host)) {
    const appRoot = path.join(appsRoot, host);
    const filePath = path.join(appRoot, decodeURIComponent(pathname));
    const isInsideApp = filePath === appRoot || filePath.startsWith(appRoot + path.sep);
    return isInsideApp ? { app: host, filePath, indexPath: path.join(appRoot, 'index.html') } : null;
  }
  return null;
};
