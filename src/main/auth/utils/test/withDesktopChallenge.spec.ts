import { describe, expect, it } from 'vitest';

import { withDesktopChallenge } from '../withDesktopChallenge';

describe('withDesktopChallenge', () => {
  it('adds the challenge and keeps where to go after signing in', () => {
    // result
    expect(withDesktopChallenge('http://localhost:7800/v1/oauth/google/start?redirect=http%3A%2F%2Flocalhost%3A7705%2F', 'abc')).toBe(
      'http://localhost:7800/v1/oauth/google/start?redirect=http%3A%2F%2Flocalhost%3A7705%2F&desktop=abc',
    );
  });

  it('replaces a challenge already there', () => {
    // result
    expect(withDesktopChallenge('http://localhost:7800/v1/oauth/google/start?desktop=old', 'new')).toBe(
      'http://localhost:7800/v1/oauth/google/start?desktop=new',
    );
  });
});
