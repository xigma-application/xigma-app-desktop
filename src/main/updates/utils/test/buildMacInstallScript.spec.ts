import { describe, expect, it } from 'vitest';

import { buildMacInstallScript } from '../buildMacInstallScript';

describe('buildMacInstallScript', () => {
  it('waits for the app to quit, swaps the bundle and opens it', () => {
    // result
    expect(buildMacInstallScript(42, '/tmp/new/Xigma.app', '/Applications/Xigma.app')).toBe(
      "while kill -0 42 2>/dev/null; do sleep 0.2; done && rm -rf '/Applications/Xigma.app' && ditto '/tmp/new/Xigma.app' '/Applications/Xigma.app' && xattr -cr '/Applications/Xigma.app' && open '/Applications/Xigma.app'",
    );
  });

  it('quotes paths with single quotes', () => {
    // result
    expect(buildMacInstallScript(1, "/a/b'c.app", '/x.app')).toContain("ditto '/a/b'\\''c.app' '/x.app'");
  });
});
