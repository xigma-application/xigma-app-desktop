import { describe, expect, it } from 'vitest';

import { getAppUrl, getUrlApp } from '../getAppUrl';

describe('getAppUrl', () => {
  it('builds the app root url by default', () => {
    // result
    expect(getAppUrl('design')).toBe('xigma-app://design/');
  });

  it('adds a missing leading slash', () => {
    // result
    expect(getAppUrl('jam', 'file/abc')).toBe('xigma-app://jam/file/abc');
  });

  it('keeps a path that already has one', () => {
    // result
    expect(getAppUrl('slides', '/file/abc?page=2')).toBe('xigma-app://slides/file/abc?page=2');
  });
});

describe('getUrlApp', () => {
  it('reads the app of an app url', () => {
    // result
    expect(getUrlApp('xigma-app://site/file/1')).toBe('site');
  });

  it('returns null for a web url', () => {
    // result
    expect(getUrlApp('https://xigma.app')).toBeNull();
  });

  it('returns null for text that is not a url', () => {
    // result
    expect(getUrlApp('nope')).toBeNull();
  });
});
