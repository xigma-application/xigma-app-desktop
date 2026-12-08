import path from 'node:path';

export const getInstalledAppPath = (execPath: string): string | null => {
  const bundle = path.resolve(execPath, '..', '..', '..');
  return bundle.endsWith('.app') ? bundle : null;
};
