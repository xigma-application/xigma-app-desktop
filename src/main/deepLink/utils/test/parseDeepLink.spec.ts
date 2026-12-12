import { describe, expect, it } from 'vitest';

import { parseDeepLink } from '../parseDeepLink';

describe('parseDeepLink', () => {
  it('reads the app and keeps path, query and hash', () => {
    // result
    expect(parseDeepLink('xigma://design/file/abc?node=1#top')).toEqual({ app: 'design', path: '/file/abc?node=1#top' });
  });

  it('opens the app root when there is no path', () => {
    // result
    expect(parseDeepLink('xigma://jam')).toEqual({ app: 'jam', path: '/' });
  });

  it('opens a Weave file', () => {
    // result
    expect(parseDeepLink('xigma://weave/weave/w1/Moodboard')).toEqual({ app: 'weave', path: '/weave/w1/Moodboard' });
  });

  it('ignores another scheme', () => {
    // result
    expect(parseDeepLink('https://design/file/abc')).toBeNull();
  });

  it('ignores an unknown app', () => {
    // result
    expect(parseDeepLink('xigma://unknown/file')).toBeNull();
  });

  it('ignores text that is not a url', () => {
    // result
    expect(parseDeepLink('not a link')).toBeNull();
  });
});
