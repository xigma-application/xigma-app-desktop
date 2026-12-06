import { getUrlApp } from '../../tabs/utils/getAppUrl';
import { GRANTED_PERMISSIONS } from '../constants';

// Electron grants every permission when nothing decides; only the apps on their localhost ports get the few they use.
export const isPermissionGranted = (permission: string, origin: string): boolean =>
  GRANTED_PERMISSIONS.includes(permission) && getUrlApp(origin) !== null;
