import { describe, expect, it } from 'vitest';

import { parseSettings } from '../parseSettings';

describe('parseSettings', () => {
  it('reads the saved choice', () => {
    // result
    expect(parseSettings('{"showInMenuBar":false}')).toEqual({ showInMenuBar: false });
  });

  it('shows Xigma in the menu bar by default', () => {
    // result
    expect([parseSettings('{}'), parseSettings('{"showInMenuBar":"no"}'), parseSettings('{oops')]).toEqual([
      { showInMenuBar: true },
      { showInMenuBar: true },
      { showInMenuBar: true },
    ]);
  });
});
