import { cp, rm } from 'node:fs/promises';
import path from 'node:path';
import { build } from 'esbuild';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'dist');
const RENDERER_PAGES = ['tabBar', 'tabsMenu', 'newTab', 'notifications'];

const nodeBundle = (entry, outfile) =>
  build({
    entryPoints: [path.join(ROOT, entry)],
    outfile: path.join(OUT, outfile),
    bundle: true,
    platform: 'node',
    format: 'cjs',
    target: 'node22',
    external: ['electron'],
    sourcemap: true,
  });

const rendererBundle = (page) =>
  build({
    entryPoints: [path.join(ROOT, 'src/renderer', page, 'index.ts')],
    outfile: path.join(OUT, 'renderer', page, 'index.js'),
    bundle: true,
    platform: 'browser',
    format: 'iife',
    target: 'chrome130',
    sourcemap: true,
  });

const copyRendererStatic = (page) =>
  cp(path.join(ROOT, 'src/renderer', page), path.join(OUT, 'renderer', page), {
    recursive: true,
    filter: (source) => !source.endsWith('.ts') && !source.endsWith('/utils'),
  });

const copyMainAssets = () => cp(path.join(ROOT, 'src/main/notifications/assets'), path.join(OUT, 'main', 'assets'), { recursive: true });

await rm(OUT, { recursive: true, force: true });
await Promise.all([
  nodeBundle('src/main/index.ts', 'main/index.js'),
  nodeBundle('src/preload/shell.ts', 'preload/shell.js'),
  nodeBundle('src/preload/app.ts', 'preload/app.js'),
  nodeBundle('src/preload/notifications.ts', 'preload/notifications.js'),
  ...RENDERER_PAGES.map(rendererBundle),
  ...RENDERER_PAGES.map(copyRendererStatic),
  copyMainAssets(),
]);
console.log('Built to dist/');
