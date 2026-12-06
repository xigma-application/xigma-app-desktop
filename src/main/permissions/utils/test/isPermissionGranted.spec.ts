import { describe, expect, it } from 'vitest';

import { isPermissionGranted } from '../isPermissionGranted';

describe('isPermissionGranted', () => {
  it('lets an app read the local fonts without asking', () => {
    // result
    expect(isPermissionGranted('local-fonts', 'http://localhost:7710')).toBe(true);
  });

  it('lets an app use the microphone for voice chat', () => {
    // result
    expect(isPermissionGranted('media', 'http://localhost:7711/')).toBe(true);
  });

  it('refuses what no app needs', () => {
    // result
    expect([isPermissionGranted('geolocation', 'http://localhost:7710'), isPermissionGranted('usb', 'http://localhost:7710')]).toEqual([
      false,
      false,
    ]);
  });

  it('refuses everyone that is not one of the apps', () => {
    // result
    expect([
      isPermissionGranted('local-fonts', 'https://example.com'),
      isPermissionGranted('local-fonts', 'file:///tabBar/index.html'),
    ]).toEqual([false, false]);
  });
});
