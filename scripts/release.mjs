import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';

import { APP_REPOS, nextVersion, readVersions, writeVersions } from './versions.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const RELEASE_DIR = path.join(ROOT, 'release');
const REPO = 'xigma-application/xigma-app-desktop';
const API = `https://api.github.com/repos/${REPO}`;
const TOKEN_FILE = path.join(homedir(), '.config/xigma/github-token');
const ASSETS = ['Xigma-mac-universal.dmg', 'Xigma-win-x64.exe', 'Xigma-win-arm64.exe'];
const BUILDS = [
  ['--mac', 'dmg', '--universal'],
  ['--win', 'nsis', '--x64'],
  ['--win', 'nsis', '--arm64'],
];

const readToken = () => process.env.GH_TOKEN ?? readFileSync(TOKEN_FILE, 'utf8').trim();

const run = (command, args) => execFileSync(command, args, { cwd: ROOT, stdio: 'inherit' });

const readHead = (repo) => execFileSync('git', ['-C', path.join(ROOT, '..', repo), 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();

const buildInstallers = (version) => {
  rmSync(RELEASE_DIR, { recursive: true, force: true });
  run('npm', ['run', 'build']);
  BUILDS.forEach((args) => run('npx', ['electron-builder', ...args, `-c.extraMetadata.version=${version}`, '--publish', 'never']));
};

const setPackageVersion = (version) => {
  const file = path.join(ROOT, 'package.json');
  writeFileSync(file, readFileSync(file, 'utf8').replace(/"version": "[^"]+"/, `"version": "${version}"`));
};

const commitRelease = (version, apps) => {
  setPackageVersion(version);
  writeVersions({ ...readVersions(), apps, released: version, version });
  run('git', ['add', 'package.json', 'versions.json']);
  run('git', ['commit', '-q', '-m', `XG-DESKTOP: Release ${version}`]);
  run('git', ['pull', '-q', '--rebase', '--autostash']);
  run('git', ['push', '-q']);
  return execFileSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim();
};

const github = async (url, init = {}) => {
  const response = await fetch(url, {
    ...init,
    headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${readToken()}`, ...init.headers },
  });
  if (!response.ok) {
    throw new Error(`${init.method ?? 'GET'} ${url}: ${response.status} ${await response.text()}`);
  }
  return response.status === 204 ? null : response.json();
};

const createRelease = (version, sha) =>
  github(`${API}/releases`, {
    method: 'POST',
    body: JSON.stringify({ tag_name: `v${version}`, target_commitish: sha, name: `Xigma ${version}`, make_latest: 'true' }),
  });

const findRelease = (version) => github(`${API}/releases/tags/v${version}`).catch(() => null);

const uploadAsset = async (release, name) => {
  const file = path.join(RELEASE_DIR, name);
  console.log(`Uploading ${name} (${Math.round(statSync(file).size / 1024 / 1024)} MB)`);
  const url = release.upload_url.replace(/\{.*\}$/, `?name=${encodeURIComponent(name)}`);
  await github(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/octet-stream', 'Content-Length': String(statSync(file).size) },
    body: readFileSync(file),
  });
};

const findMissingAssets = () => ASSETS.filter((name) => !existsSync(path.join(RELEASE_DIR, name)));

const isUploadOnly = process.argv.includes('--upload-only');
const version = isUploadOnly ? readVersions().released : nextVersion(readVersions());
const apps = Object.fromEntries(APP_REPOS.map((repo) => [repo, readHead(repo)]));
if (!isUploadOnly) {
  buildInstallers(version);
}
const missing = findMissingAssets();
if (missing.length > 0) {
  throw new Error(`Missing installers: ${missing.join(', ')} (release/ has ${readdirSync(RELEASE_DIR).join(', ')})`);
}
const sha = isUploadOnly ? 'main' : commitRelease(version, apps);
const release = (await findRelease(version)) ?? (await createRelease(version, sha));
const uploaded = new Set(release.assets.map((asset) => asset.name));
for (const name of ASSETS.filter((asset) => !uploaded.has(asset))) {
  await uploadAsset(release, name);
}
console.log(`Released ${release.html_url}`);
