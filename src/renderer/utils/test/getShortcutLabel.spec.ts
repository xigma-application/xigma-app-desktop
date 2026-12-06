import { describe, expect, it } from 'vitest';

import { getShortcutLabel } from '../getShortcutLabel';

describe('getShortcutLabel', () => {
  it('uses the Mac symbols on macOS', () => {
    // result
    expect(getShortcutLabel('darwin', 'T')).toBe('⇧⌘T');
  });

  it('spells out Ctrl on Windows', () => {
    // result
    expect(getShortcutLabel('win32', 'Y')).toBe('Ctrl+Shift+Y');
  });
});
