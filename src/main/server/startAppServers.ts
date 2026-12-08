import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import path from 'node:path';

import { APP_NAMES, APP_PORTS, SHARED_APP_FILES } from '../../shared/constants';
import { type TAppName } from '../../shared/types';
import { getContentType } from './utils/getContentType';
import { findStaticFile } from './utils/findStaticFile';

const isFile = (filePath: string): Promise<boolean> =>
  stat(filePath).then(
    (stats) => stats.isFile(),
    () => false,
  );

const sendFile = (response: ServerResponse, filePath: string): void => {
  response.writeHead(200, { 'Cache-Control': 'no-cache', 'Content-Type': getContentType(filePath) });
  createReadStream(filePath).pipe(response);
};

const serveRequest = async (appRoots: string[], request: IncomingMessage, response: ServerResponse): Promise<void> => {
  const filePath = await findStaticFile(appRoots, request.url ?? '/', isFile);
  if (filePath === null) {
    response.writeHead(404).end();
    return;
  }
  sendFile(response, filePath);
};

// Both loopback addresses, because "localhost" may resolve to either: a dev server on 127.0.0.1 and the
// shell on ::1 would otherwise split one port between two apps.
const LOOPBACK_HOSTS = ['127.0.0.1', '::1'];

const listenOn = (server: Server, port: number, host: string): Promise<boolean> =>
  new Promise((resolve) => {
    server.once('error', () => resolve(false));
    server.listen(port, host, () => resolve(true));
  });

// A port busy on either address means that app's Vite dev server is running: the tab then loads it instead.
const listen = async (app: TAppName, appsRoot: string): Promise<string> => {
  const appRoot = path.join(appsRoot, app);
  const appRoots = [appRoot, path.join(appsRoot, SHARED_APP_FILES)];
  const servers = LOOPBACK_HOSTS.map(() => createServer((request, response) => serveRequest(appRoots, request, response)));
  const bound = await Promise.all(servers.map((server, index) => listenOn(server, APP_PORTS[app], LOOPBACK_HOSTS[index])));
  if (bound.every(Boolean)) {
    return `${app}: serving ${appRoot} on ${APP_PORTS[app]}`;
  }
  servers.forEach((server) => server.close());
  return `${app}: port ${APP_PORTS[app]} is busy, using the server already on it`;
};

export const startAppServers = async (appsRoot: string): Promise<void> => {
  const results = await Promise.all(APP_NAMES.map((app) => listen(app, appsRoot)));
  process.stdout.write(`${results.join('\n')}\n`);
};
