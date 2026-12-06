import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { resolveStaticFile } from '../resolveStaticFile';

const ROOT = path.join(path.sep, 'apps', 'design');

describe('resolveStaticFile', () => {
  it('maps a request path into the app folder', () => {
    // result
    expect(resolveStaticFile(ROOT, '/assets/index.js?v=1')).toBe(path.join(ROOT, 'assets', 'index.js'));
  });

  it('decodes escaped characters', () => {
    // result
    expect(resolveStaticFile(ROOT, '/fonts/My%20Font.woff2')).toBe(path.join(ROOT, 'fonts', 'My Font.woff2'));
  });

  it('rejects an encoded path that leaves the app folder', () => {
    // result
    expect(resolveStaticFile(ROOT, '/..%2F..%2Fetc%2Fpasswd')).toBeNull();
  });

  it('rejects a path that cannot be decoded', () => {
    // result
    expect(resolveStaticFile(ROOT, '/%E0%A4%A')).toBeNull();
  });

  it('accepts the app root itself', () => {
    // result
    expect(resolveStaticFile(ROOT, '/')).toBe(path.join(ROOT, path.sep));
  });
});
