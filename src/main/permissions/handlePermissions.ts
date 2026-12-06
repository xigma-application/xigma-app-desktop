import { session } from 'electron';

import { isPermissionGranted } from './utils/isPermissionGranted';

const getOrigin = (url: string): string => (URL.canParse(url) ? new URL(url).origin : '');

export const handlePermissions = (): void => {
  session.defaultSession.setPermissionCheckHandler((_webContents, permission, origin) => isPermissionGranted(permission, origin));
  session.defaultSession.setPermissionRequestHandler((webContents, permission, callback, details) =>
    callback(isPermissionGranted(permission, getOrigin(details.requestingUrl ?? webContents.getURL()))),
  );
};
