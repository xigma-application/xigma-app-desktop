import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';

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

const buildInstallers = () => {
  rmSync(RELEASE_DIR, { recursive: true, force: true });
  run('npm', ['run', 'build']);
  BUILDS.forEach((args) => run('npx', ['electron-builder', ...args, '--publish', 'never']));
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

const createRelease = (version) =>
  github(`${API}/releases`, {
    method: 'POST',
    body: JSON.stringify({ tag_name: `v${version}`, target_commitish: 'main', name: `Xigma ${version}`, make_latest: 'true' }),
  });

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

const { version } = JSON.parse(readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
if (!process.argv.includes('--upload-only')) {
  buildInstallers();
}
const missing = findMissingAssets();
if (missing.length > 0) {
  throw new Error(`Missing installers: ${missing.join(', ')} (release/ has ${readdirSync(RELEASE_DIR).join(', ')})`);
}
const release = await createRelease(version);
for (const name of ASSETS) {
  await uploadAsset(release, name);
}
console.log(`Released ${release.html_url}`);
