import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { resolveAppFile } from '../resolveAppFile';

const ROOT = path.join(path.sep, 'apps');

describe('resolveAppFile', () => {
  it('maps an asset url into the app folder', () => {
    // result
    expect(resolveAppFile('xigma-app://design/assets/index.js', ROOT)).toEqual({
      app: 'design',
      filePath: path.join(ROOT, 'design', 'assets', 'index.js'),
      indexPath: path.join(ROOT, 'design', 'index.html'),
    });
  });

  it('decodes escaped characters in the path', () => {
    // result
    expect(resolveAppFile('xigma-app://jam/fonts/My%20Font.woff2', ROOT)?.filePath).toBe(path.join(ROOT, 'jam', 'fonts', 'My Font.woff2'));
  });

  it('rejects an unknown app', () => {
    // result
    expect(resolveAppFile('xigma-app://unknown/index.html', ROOT)).toBeNull();
  });

  it('rejects an encoded path that leaves the app folder', () => {
    // result
    expect(resolveAppFile('xigma-app://design/..%2F..%2Fetc%2Fpasswd', ROOT)).toBeNull();
  });

  it('accepts the app root itself', () => {
    // result
    expect(resolveAppFile('xigma-app://spec', ROOT)?.filePath).toBe(path.join(ROOT, 'spec'));
  });
});
