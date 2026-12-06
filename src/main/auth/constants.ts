import { AUTH_SERVER_URL } from '../files/constants';

export const GOOGLE_START_PATH = '/v1/oauth/google/start';
export const EXCHANGE_URL = `${AUTH_SERVER_URL}/v1/desktop/exchange`;
export const AUTH_CALLBACK_HOST = 'auth';
// The auth server keeps a handoff code 2 minutes; the browser part (Google's screens) may take longer.
export const PENDING_LIFETIME_MS = 10 * 60 * 1000;
