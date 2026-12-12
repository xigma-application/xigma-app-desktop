import { type TAppName, type TFileKind } from '../../shared/types';

// Same servers as getAppUrl('xigma-server-api' | 'xigma-server-auth', 'development') in @xigma/utils.
export const API_SERVER_URL = 'http://localhost:7810';
export const AUTH_SERVER_URL = 'http://localhost:7800';
// Where the files app keeps the team picked in its team switcher (xigma-app-files, utils/storedTeam.ts).
export const TEAM_STORAGE_KEY = 'xigma.files.teamId';
export const RECENTS_LIMIT = 30;
export const FILE_KINDS: TFileKind[] = ['buzz', 'design', 'jam', 'make', 'site', 'slides', 'spec', 'weave'];

// Mirrors FILE_LINK_APPS and FILE_LINK_PATHS in @xigma/utils (fileUrl/constants.ts).
export const FILE_KIND_APPS: Record<TFileKind, TAppName> = {
  buzz: 'buzz',
  design: 'design',
  jam: 'jam',
  make: 'make',
  site: 'site',
  slides: 'slides',
  spec: 'spec',
  weave: 'weave',
};

export const FILE_LINK_PATHS: Record<TFileKind, string> = {
  buzz: 'buzz',
  design: 'design',
  jam: 'board',
  make: 'make',
  site: 'site',
  slides: 'slides',
  spec: 'spec',
  weave: 'weave',
};
