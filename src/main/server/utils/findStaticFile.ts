import path from 'node:path';

import { resolveStaticFile } from './resolveStaticFile';

export const findStaticFile = async (
  roots: string[],
  requestUrl: string,
  isFile: (filePath: string) => Promise<boolean>,
): Promise<string | null> => {
  const candidates = roots.map((root) => resolveStaticFile(root, requestUrl));
  if (candidates[0] === null) {
    return null;
  }
  for (const candidate of candidates) {
    if (candidate !== null && (await isFile(candidate))) {
      return candidate;
    }
  }
  return path.join(roots[0], 'index.html');
};
