import { describe, expect, it } from 'vitest';

import { parseAuthCallback } from '../parseAuthCallback';

describe('parseAuthCallback', () => {
  it('reads the code from the sign-in callback', () => {
    // result
    expect(parseAuthCallback('xigma://auth?code=a-b_c')).toBe('a-b_c');
  });

  it('ignores a callback without a code', () => {
    // result
    expect([parseAuthCallback('xigma://auth'), parseAuthCallback('xigma://auth?code=')]).toEqual([null, null]);
  });

  it('ignores links that open an app', () => {
    // result
    expect(parseAuthCallback('xigma://design/file/abc?code=x')).toBeNull();
  });

  it('ignores another scheme and text that is not a url', () => {
    // result
    expect([parseAuthCallback('https://auth?code=x'), parseAuthCallback('nope')]).toEqual([null, null]);
  });
});
