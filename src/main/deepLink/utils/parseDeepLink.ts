import { APP_NAMES, DEEP_LINK_SCHEME } from '../../../shared/constants';
import { type TAppName } from '../../../shared/types';

export type TDeepLink = {
  app: TAppName;
  path: string;
};

// xigma://design/file/abc?node=1 -> { app: 'design', path: '/file/abc?node=1' }
export const parseDeepLink = (link: string): TDeepLink | null => {
  if (URL.canParse(link)) {
    const url = new URL(link);
    const app = url.host as TAppName;
    const isOpenable = url.protocol === `${DEEP_LINK_SCHEME}:` && APP_NAMES.includes(app);
    return isOpenable ? { app, path: `${url.pathname || '/'}${url.search}${url.hash}` } : null;
  }
  return null;
};
