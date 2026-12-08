import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { findStaticFile } from '../findStaticFile';

const APP = path.join(path.sep, 'apps', 'design');
const SHARED = path.join(path.sep, 'apps', '_shared');
const ROOTS = [APP, SHARED];

const existing = (...files: string[]) => async (filePath: string) => files.includes(filePath);

describe('findStaticFile', () => {
  it('serves the app own file first', async () => {
    // before
    const file = path.join(APP, 'assets', 'a.js');
    const shared = path.join(SHARED, 'assets', 'a.js');

    // result
    expect(await findStaticFile(ROOTS, '/assets/a.js', existing(file, shared))).toBe(file);
  });

  it('falls back to the shared folder', async () => {
    // before
    const shared = path.join(SHARED, 'assets', 'b.png');

    // result
    expect(await findStaticFile(ROOTS, '/assets/b.png', existing(shared))).toBe(shared);
  });

  it('serves index.html for a route found in neither folder', async () => {
    // result
    expect(await findStaticFile(ROOTS, '/file/abc', existing())).toBe(path.join(APP, 'index.html'));
  });

  it('rejects a path that leaves the app folder', async () => {
    // result
    expect(await findStaticFile(ROOTS, '/..%2F..%2Fetc%2Fpasswd', existing())).toBeNull();
  });
});
