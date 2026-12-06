import { APP_NAMES, APP_PORTS } from '../../../shared/constants';
import { type TAppName } from '../../../shared/types';

const LOCAL_HOSTS = ['localhost', '127.0.0.1'];

export const getAppUrl = (app: TAppName, path = '/'): string =>
  `http://localhost:${APP_PORTS[app]}${path.startsWith('/') ? path : `/${path}`}`;

// The app served on a localhost url's port, or null for any other url.
export const getUrlApp = (url: string): TAppName | null => {
  if (URL.canParse(url)) {
    const { hostname, port, protocol } = new URL(url);
    const isLocal = protocol === 'http:' && LOCAL_HOSTS.includes(hostname);
    return isLocal ? (APP_NAMES.find((app) => String(APP_PORTS[app]) === port) ?? null) : null;
  }
  return null;
};
