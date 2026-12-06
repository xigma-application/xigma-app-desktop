import { type TFileKind, type TRecentFile, type TRecentsResult } from '../../shared/types';
import { request } from '../http/request';
import { API_SERVER_URL, AUTH_SERVER_URL } from './constants';
import { toRecentFiles } from './utils/toRecentFiles';

export const fetchRecents = async (): Promise<TRecentsResult> => {
  const { status, data } = await request(`${API_SERVER_URL}/v1/recent`);
  switch (true) {
    case status === 401:
      return { status: 'signedOut' };
    case status >= 200 && status < 300:
      return { files: toRecentFiles(data), status: 'ok' };
    default:
      return { status: 'error' };
  }
};

const fetchFirstTeamId = async (): Promise<string | null> => {
  const { data } = await request(`${AUTH_SERVER_URL}/v1/teams`);
  const [team] = Array.isArray(data) ? (data as { id?: unknown }[]) : [];
  return typeof team?.id === 'string' ? team.id : null;
};

// The team picked in the files app, else the first one, as the files app's currentTeamId does.
export const createFile = async (kind: TFileKind, storedTeamId: string | null): Promise<TRecentFile | null> => {
  const teamId = storedTeamId ?? (await fetchFirstTeamId());
  if (teamId) {
    const { status, data } = await request(`${API_SERVER_URL}/v1/teams/${encodeURIComponent(teamId)}/files`, {
      body: JSON.stringify({ kind }),
      headers: { 'Content-Type': 'application/json' },
      method: 'POST',
    });
    const isCreated = status >= 200 && status < 300 && data !== null;
    return isCreated ? { ...(data as TRecentFile), viewedAt: new Date().toISOString() } : null;
  }
  return null;
};
