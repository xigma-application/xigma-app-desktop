import { stat } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { net, protocol } from 'electron';

import { APP_SCHEME } from '../../shared/constants';
import { resolveAppFile } from './utils/resolveAppFile';

const isFile = (filePath: string): Promise<boolean> =>
  stat(filePath).then(
    (stats) => stats.isFile(),
    () => false,
  );

// Must run before app 'ready': a standard, secure scheme gives each app its own origin
// (xigma-app://design), so the absolute /assets/... paths in Vite builds resolve.
export const registerAppScheme = (): void => {
  protocol.registerSchemesAsPrivileged([
    { privileges: { corsEnabled: true, secure: true, standard: true, stream: true, supportFetchAPI: true }, scheme: APP_SCHEME },
  ]);
};

const serveAppFile = async (request: Request, appsRoot: string): Promise<Response> => {
  const resolved = resolveAppFile(request.url, appsRoot);
  if (resolved) {
    const target = (await isFile(resolved.filePath)) ? resolved.filePath : resolved.indexPath;
    return net.fetch(pathToFileURL(target).toString());
  }
  return new Response('Not found', { status: 404 });
};

export const handleAppProtocol = (appsRoot: string): void => {
  protocol.handle(APP_SCHEME, (request) => serveAppFile(request, appsRoot));
};
