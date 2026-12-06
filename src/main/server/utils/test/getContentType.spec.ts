import { describe, expect, it } from 'vitest';

import { getContentType } from '../getContentType';

describe('getContentType', () => {
  it('serves scripts as javascript so module scripts load', () => {
    // result
    expect(getContentType('/apps/design/assets/index.js')).toBe('text/javascript; charset=utf-8');
  });

  it('serves wasm with its own type so streaming compile works', () => {
    // result
    expect(getContentType('/apps/design/assets/engine.WASM')).toBe('application/wasm');
  });

  it('falls back to binary for an unknown extension', () => {
    // result
    expect(getContentType('/apps/design/assets/data.bin')).toBe('application/octet-stream');
  });
});
