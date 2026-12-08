import { describe, expect, it } from 'vitest';

import { isNewerVersion } from '../isNewerVersion';

describe('isNewerVersion', () => {
  it('sees a higher patch, minor or major as newer', () => {
    // result
    expect(isNewerVersion('v0.1.2', '0.1.1')).toBe(true);
    expect(isNewerVersion('0.2.0', '0.1.9')).toBe(true);
    expect(isNewerVersion('1.0.0', '0.9.9')).toBe(true);
  });

  it('does not see the same or an older version as newer', () => {
    // result
    expect(isNewerVersion('v0.1.1', '0.1.1')).toBe(false);
    expect(isNewerVersion('0.1.0', '0.1.1')).toBe(false);
    expect(isNewerVersion('0.0.9', '0.1.0')).toBe(false);
  });

  it('treats missing parts as zero', () => {
    // result
    expect(isNewerVersion('0.2', '0.1.5')).toBe(true);
    expect(isNewerVersion('0.1.0', '0.1')).toBe(false);
  });
});
