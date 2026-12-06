import { net } from 'electron';

export type TResponse = { status: number; data: unknown };

const NETWORK_ERROR: TResponse = { data: null, status: 0 };

// net.fetch runs in the main process with the window's session, so the sign-in cookie set by the
// auth server on localhost goes along (and is stored), as for the apps' fetch(..., { credentials: 'include' }).
export const request = async (url: string, init: RequestInit = {}): Promise<TResponse> => {
  try {
    const response = await net.fetch(url, { ...init, credentials: 'include' });
    const text = await response.text();
    return { data: text ? JSON.parse(text) : null, status: response.status };
  } catch {
    return NETWORK_ERROR;
  }
};

export const isSuccess = ({ status }: TResponse): boolean => status >= 200 && status < 300;
