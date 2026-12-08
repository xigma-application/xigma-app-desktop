import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync } from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const APPS_DIR = path.join(ROOT, 'resources/apps');
const SHARED = '_shared';
const SHARED_DIR = path.join(APPS_DIR, SHARED);
const KEEP_IN_APP = new Set(['index.html']);

const listFiles = (dir, prefix = '') =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const relative = path.join(prefix, entry.name);
    return entry.isDirectory() ? listFiles(path.join(dir, entry.name), relative) : [relative];
  });

const hashFile = (filePath) => createHash('sha1').update(readFileSync(filePath)).digest('hex');

const collectCopies = (apps) => {
  const copies = new Map();
  apps.forEach((app) =>
    listFiles(path.join(APPS_DIR, app))
      .filter((relative) => !KEEP_IN_APP.has(relative))
      .forEach((relative) => copies.set(relative, [...(copies.get(relative) ?? []), app])),
  );
  return copies;
};

const groupByHash = (relative, apps) =>
  apps.reduce((groups, app) => {
    const hash = hashFile(path.join(APPS_DIR, app, relative));
    groups.set(hash, [...(groups.get(hash) ?? []), app]);
    return groups;
  }, new Map());

const sharedHash = (relative) => {
  const filePath = path.join(SHARED_DIR, relative);
  return existsSync(filePath) ? hashFile(filePath) : null;
};

const moveToShared = (relative, app) => {
  const target = path.join(SHARED_DIR, relative);
  mkdirSync(path.dirname(target), { recursive: true });
  renameSync(path.join(APPS_DIR, app, relative), target);
};

const shareFile = (relative, apps) => {
  const existing = sharedHash(relative);
  const groups = groupByHash(relative, apps);
  const [hash, sameApps] = existing !== null && groups.has(existing) ? [existing, groups.get(existing)] : [...groups].sort((a, b) => b[1].length - a[1].length)[0];
  const isAlreadyShared = existing === hash;
  if (!isAlreadyShared && (existing !== null || sameApps.length < 2)) {
    return 0;
  }
  const [first, ...rest] = sameApps;
  if (isAlreadyShared) {
    rmSync(path.join(APPS_DIR, first, relative));
  } else {
    moveToShared(relative, first);
  }
  rest.forEach((app) => rmSync(path.join(APPS_DIR, app, relative)));
  return statSync(path.join(SHARED_DIR, relative)).size * (isAlreadyShared ? sameApps.length : rest.length);
};

const apps = readdirSync(APPS_DIR, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && entry.name !== SHARED)
  .map((entry) => entry.name);
let saved = 0;
for (const [relative, owners] of collectCopies(apps)) {
  saved += owners.length > 1 || sharedHash(relative) !== null ? shareFile(relative, owners) : 0;
}
console.log(`Shared files: ${Math.round(saved / 1024 / 1024)} MB saved in resources/apps/${SHARED}`);
