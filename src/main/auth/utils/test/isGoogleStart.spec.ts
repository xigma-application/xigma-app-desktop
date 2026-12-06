import { describe, expect, it } from 'vitest';

import { isGoogleStart } from '../isGoogleStart';

describe('isGoogleStart', () => {
  it('spots the auth server starting Google sign-in', () => {
    // result
    expect(isGoogleStart('http://localhost:7800/v1/oauth/google/start?redirect=http%3A%2F%2Flocalhost%3A7705%2F')).toBe(true);
  });

  it('ignores the Google callback and other auth server pages', () => {
    // result
    expect([isGoogleStart('http://localhost:7800/v1/oauth/google/callback'), isGoogleStart('http://localhost:7800/v1/me')]).toEqual([
      false,
      false,
    ]);
  });

  it('ignores the same path on another server', () => {
    // result
    expect(isGoogleStart('http://localhost:7810/v1/oauth/google/start')).toBe(false);
  });

  it('ignores text that is not a url', () => {
    // result
    expect(isGoogleStart('google')).toBe(false);
  });
});
