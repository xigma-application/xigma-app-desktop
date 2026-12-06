import { describe, expect, it } from 'vitest';

import { getNextActiveId } from '../getNextActiveId';

describe('getNextActiveId', () => {
  it('keeps the active tab when another one closes', () => {
    // result
    expect(getNextActiveId([1, 2, 3], 1, 3)).toBe(3);
  });

  it('moves to the right neighbour of the closed active tab', () => {
    // result
    expect(getNextActiveId([1, 2, 3], 2, 2)).toBe(3);
  });

  it('moves to the left neighbour when the last tab closes', () => {
    // result
    expect(getNextActiveId([1, 2, 3], 3, 3)).toBe(2);
  });

  it('returns -1 when no tab is left', () => {
    // result
    expect(getNextActiveId([1], 1, 1)).toBe(-1);
  });
});
