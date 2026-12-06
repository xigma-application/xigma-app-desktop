import { APP_SCHEME } from '../../../shared/constants';
import { type TAppName } from '../../../shared/types';

export const getAppUrl = (app: TAppName, path = '/'): string => `${APP_SCHEME}://${app}${path.startsWith('/') ? path : `/${path}`}`;

// The app a xigma-app:// url belongs to, or null for any other url.
export const getUrlApp = (url: string): string | null =>
  URL.canParse(url) && new URL(url).protocol === `${APP_SCHEME}:` ? new URL(url).host : null;
