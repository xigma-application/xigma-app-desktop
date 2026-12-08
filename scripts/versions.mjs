import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const VERSIONS_FILE = path.resolve(import.meta.dirname, '..', 'versions.json');

export const APP_REPOS = ['xigma-app-tools', 'xigma-app-files', 'xigma-app-auth'];

export const readVersions = () => JSON.parse(readFileSync(VERSIONS_FILE, 'utf8'));

export const writeVersions = (versions) => writeFileSync(VERSIONS_FILE, `${JSON.stringify(versions, null, 2)}\n`);

export const bumpPatch = (version) => {
  const [major, minor, patch] = version.split('.').map(Number);
  return `${major}.${minor}.${patch + 1}`;
};

export const nextVersion = ({ version, released }) => (version === released ? bumpPatch(released) : version);
