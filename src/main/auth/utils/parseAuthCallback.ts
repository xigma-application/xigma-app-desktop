import { DEEP_LINK_SCHEME } from '../../../shared/constants';
import { AUTH_CALLBACK_HOST } from '../constants';

// xigma://auth?code=… -> the one-time code the auth server issued after Google, or null.
export const parseAuthCallback = (link: string): string | null => {
  if (URL.canParse(link)) {
    const url = new URL(link);
    const isCallback = url.protocol === `${DEEP_LINK_SCHEME}:` && url.host === AUTH_CALLBACK_HOST;
    return isCallback ? url.searchParams.get('code') || null : null;
  }
  return null;
};
