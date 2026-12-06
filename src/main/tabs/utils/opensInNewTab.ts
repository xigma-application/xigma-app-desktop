import { type TAppName } from '../../../shared/types';
import { getUrlApp } from './getAppUrl';

// Files and sign-in navigate inside the tab they are in (Home -> sign-in -> Home);
// a link from one app into a tool app opens that tool in its own tab, as in Figma.
const IN_PLACE_APPS: TAppName[] = ['files', 'auth'];

export const opensInNewTab = (fromApp: TAppName | null, url: string): boolean => {
  const target = getUrlApp(url);
  return target !== null && target !== fromApp && !IN_PLACE_APPS.includes(target);
};
