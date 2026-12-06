import { describe, expect, it } from 'vitest';

import { getRecentlyClosed } from '../getRecentlyClosed';

import { type TAppName, type TTabKind } from '../../../../shared/types';

const entry = (title: string): { app: TAppName; kind: TTabKind; title: string } => ({ app: 'design', kind: 'app', title });

describe('getRecentlyClosed', () => {
  it('lists the newest closed tab first and keeps its stack index', () => {
    // result
    expect(getRecentlyClosed([entry('A'), entry('B')])).toEqual([
      { app: 'design', index: 1, kind: 'app', title: 'B' },
      { app: 'design', index: 0, kind: 'app', title: 'A' },
    ]);
  });

  it('keeps only the ten newest', () => {
    // before
    const closed = Array.from({ length: 12 }, (_, index) => entry(String(index)));

    // result
    expect(getRecentlyClosed(closed).map(({ index }) => index)).toEqual([11, 10, 9, 8, 7, 6, 5, 4, 3, 2]);
  });
});
