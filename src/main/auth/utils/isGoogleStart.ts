import { AUTH_SERVER_URL } from '../../files/constants';
import { GOOGLE_START_PATH } from '../constants';

// The auth server's "Continue with Google" entry, which Google refuses inside an embedded web view.
export const isGoogleStart = (url: string): boolean => {
  if (URL.canParse(url)) {
    const { origin, pathname } = new URL(url);
    return origin === AUTH_SERVER_URL && pathname === GOOGLE_START_PATH;
  }
  return false;
};
