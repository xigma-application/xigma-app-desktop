import { describe, expect, it } from 'vitest';

import { opensInNewTab } from '../opensInNewTab';

describe('opensInNewTab', () => {
  it('opens a tool linked from Home in a new tab', () => {
    // result
    expect(opensInNewTab('files', 'http://localhost:7710/file/abc')).toBe(true);
  });

  it('opens Weave linked from Home in a new tab', () => {
    // result
    expect(opensInNewTab('files', 'http://localhost:7719/weave/w1')).toBe(true);
  });

  it('keeps sign-in in the same tab', () => {
    // result
    expect(opensInNewTab('files', 'http://localhost:7725/login')).toBe(false);
  });

  it('keeps the way back to Home in the same tab', () => {
    // result
    expect(opensInNewTab('auth', 'http://localhost:7705/')).toBe(false);
  });

  it('keeps navigation inside the same app', () => {
    // result
    expect(opensInNewTab('design', 'http://localhost:7710/file/other')).toBe(false);
  });

  it('leaves urls of no app to the caller', () => {
    // result
    expect(opensInNewTab('design', 'https://xigma.app')).toBe(false);
  });
});
