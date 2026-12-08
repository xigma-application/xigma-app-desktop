import { APP_REPOS, nextVersion, readVersions, writeVersions } from './versions.mjs';

const [repo, sha] = process.argv.slice(2);
if (!APP_REPOS.includes(repo) || !/^[0-9a-f]{40}$/.test(sha ?? '')) {
  throw new Error(`Usage: record-app-commit.mjs <${APP_REPOS.join('|')}> <commit sha>`);
}
const versions = readVersions();
if (versions.apps[repo] === sha) {
  console.log(`${repo} is already at ${sha}`);
} else {
  const version = nextVersion(versions);
  writeVersions({ ...versions, apps: { ...versions.apps, [repo]: sha }, version });
  console.log(`${repo} -> ${sha}, Xigma ${version}`);
}
