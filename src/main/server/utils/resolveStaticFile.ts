import path from 'node:path';

// /assets/index.js -> <appRoot>/assets/index.js. Null for a path that leaves the app's folder or
// can't be decoded; the caller falls back to index.html for SPA routes.
export const resolveStaticFile = (appRoot: string, requestUrl: string): string | null => {
  const { pathname } = new URL(requestUrl, 'http://localhost');
  try {
    const filePath = path.join(appRoot, decodeURIComponent(pathname));
    const isInsideApp = filePath === appRoot || filePath.startsWith(appRoot + path.sep);
    return isInsideApp ? filePath : null;
  } catch {
    return null;
  }
};
