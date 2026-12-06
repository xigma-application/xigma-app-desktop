import { describe, expect, it } from 'vitest';

import { matchesQuery } from '../matchesQuery';

describe('matchesQuery', () => {
  it('matches every title for an empty query', () => {
    // result
    expect(matchesQuery('Landing page', '  ')).toBe(true);
  });

  it('ignores case', () => {
    // result
    expect(matchesQuery('Landing Page', 'landing p')).toBe(true);
  });

  it('ignores Polish accents', () => {
    // result
    expect(matchesQuery('Główna strona', 'glowna')).toBe(true);
  });

  it('rejects a title without the query', () => {
    // result
    expect(matchesQuery('Landing page', 'pricing')).toBe(false);
  });
});
