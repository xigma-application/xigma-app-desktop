import { describe, expect, it } from 'vitest';

import { getAppUrl, getUrlApp } from '../getAppUrl';

describe('getAppUrl', () => {
  it('builds the app root url on its port by default', () => {
    // result
    expect(getAppUrl('design')).toBe('http://localhost:7710/');
  });

  it('adds a missing leading slash', () => {
    // result
    expect(getAppUrl('jam', 'file/abc')).toBe('http://localhost:7711/file/abc');
  });

  it('keeps a path that already has one', () => {
    // result
    expect(getAppUrl('slides', '/file/abc?page=2')).toBe('http://localhost:7714/file/abc?page=2');
  });
});

describe('getUrlApp', () => {
  it('reads the app from the localhost port', () => {
    // result
    expect(getUrlApp('http://localhost:7718/file/1')).toBe('site');
  });

  it('reads Weave from its port', () => {
    // result
    expect(getUrlApp('http://localhost:7719/weave/w1')).toBe('weave');
  });

  it('accepts 127.0.0.1 as localhost', () => {
    // result
    expect(getUrlApp('http://127.0.0.1:7725/login')).toBe('auth');
  });

  it('returns null for a localhost port no app uses', () => {
    // result
    expect(getUrlApp('http://localhost:7810/v1')).toBeNull();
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
