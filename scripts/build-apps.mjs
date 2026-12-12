// Builds each app in development mode straight into resources/apps/<app>, where the shell serves it
// on the app's localhost port. Development mode matters: the apps' getAppUrl then points at
// http://localhost:<port> for the other apps, the API and sign-in, not at the *.xigma.app domains.
// Usage: npm run build:apps [-- design jam]
import { spawnSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const WORK = path.resolve(ROOT, '..');
const SOURCES = {
  auth: 'xigma-app-auth',
  files: 'xigma-app-files',
  design: 'xigma-app-tools/apps/design',
  jam: 'xigma-app-tools/apps/jam',
  slides: 'xigma-app-tools/apps/slides',
  site: 'xigma-app-tools/apps/site',
  buzz: 'xigma-app-tools/apps/buzz',
  make: 'xigma-app-tools/apps/make',
  spec: 'xigma-app-tools/apps/spec',
  weave: 'xigma-app-tools/apps/weave',
};

const buildApp = (app) => {
  const outDir = path.join(ROOT, 'resources/apps', app);
  const { status } = spawnSync('npx', ['vite', 'build', '--mode', 'development', '--outDir', outDir, '--emptyOutDir'], {
    cwd: path.join(WORK, SOURCES[app]),
    // Vite builds with NODE_ENV=production whatever the mode, which would make import.meta.env.PROD true.
    env: { ...process.env, NODE_ENV: 'development' },
    stdio: 'inherit',
  });
  return `${app}: ${status === 0 ? 'built' : `failed (exit ${status})`}`;
};

const requested = process.argv.slice(2);
const apps = requested.length > 0 ? requested : Object.keys(SOURCES);
if (requested.length === 0) {
  rmSync(path.join(ROOT, 'resources/apps/_shared'), { recursive: true, force: true });
}
const results = apps.map(buildApp);
console.log(`\n${results.join('\n')}`);
process.exitCode = results.some((line) => line.includes('failed')) ? 1 : 0;
if (process.exitCode === 0) {
  spawnSync('node', [path.join(ROOT, 'scripts/share-app-files.mjs')], { stdio: 'inherit' });
}
