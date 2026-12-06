import { describe, expect, it } from 'vitest';

import { describeUpdateCheck } from '../describeUpdateCheck';

describe('describeUpdateCheck', () => {
  it('says a found update is downloading', () => {
    // result
    expect(describeUpdateCheck({ status: 'available', version: '0.2.0' })).toEqual({
      detail: 'Xigma 0.2.0 is downloading and will be installed when you quit.',
      title: 'An update is on its way',
    });
  });

  it('says the running version is the newest', () => {
    // result
    expect(describeUpdateCheck({ status: 'upToDate', version: '0.1.0' }).title).toBe('You’re up to date');
  });

  it('says the check failed', () => {
    // result
    expect(describeUpdateCheck({ status: 'failed' }).title).toBe('Couldn’t check for updates');
  });
});
