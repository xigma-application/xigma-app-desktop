// Copies each app's built dist into resources/apps/<app>, where the shell serves it offline.
// Build the apps first in their own repos (npm run build).
import { cp, rm, stat } from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const WORK = path.resolve(ROOT, '..');
const TARGET = path.join(ROOT, 'resources/apps');
const SOURCES = {
  files: 'xigma-app-files/dist',
  design: 'xigma-app-tools/apps/design/dist',
  jam: 'xigma-app-tools/apps/jam/dist',
  slides: 'xigma-app-tools/apps/slides/dist',
  site: 'xigma-app-tools/apps/site/dist',
  buzz: 'xigma-app-tools/apps/buzz/dist',
  make: 'xigma-app-tools/apps/make/dist',
  spec: 'xigma-app-tools/apps/spec/dist',
};

const exists = (dir) =>
  stat(dir).then(
    () => true,
    () => false,
  );

const pullApp = async ([app, relative]) => {
  const source = path.join(WORK, relative);
  const target = path.join(TARGET, app);
  if (await exists(source)) {
    await rm(target, { recursive: true, force: true });
    await cp(source, target, { recursive: true });
    return `${app}: copied from ${relative}`;
  }
  return `${app}: skipped, ${relative} is missing`;
};

const results = await Promise.all(Object.entries(SOURCES).map(pullApp));
console.log(results.join('\n'));
