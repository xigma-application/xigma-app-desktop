import { describe, expect, it } from 'vitest';

import { toRecentFiles } from '../toRecentFiles';

const row = (key: string, viewedAt: string, extra: Record<string, unknown> = {}): Record<string, unknown> => ({
  id: `id-${key}`,
  key,
  kind: 'design',
  name: `File ${key}`,
  teamId: 't1',
  thumbnailUrl: null,
  viewedAt,
  ...extra,
});

describe('toRecentFiles', () => {
  it('keeps what the page shows, newest view first', () => {
    // result
    expect(
      toRecentFiles([row('a', '2026-12-01T10:00:00Z'), row('b', '2026-12-06T10:00:00Z', { thumbnailUrl: 'http://localhost:7830/t.png' })]),
    ).toEqual([
      { key: 'b', kind: 'design', name: 'File b', thumbnailUrl: 'http://localhost:7830/t.png', viewedAt: '2026-12-06T10:00:00Z' },
      { key: 'a', kind: 'design', name: 'File a', thumbnailUrl: null, viewedAt: '2026-12-01T10:00:00Z' },
    ]);
  });

  it('keeps Weave files', () => {
    // result
    expect(toRecentFiles([row('w', '2026-12-01T10:00:00Z', { kind: 'weave' })])).toEqual([
      { key: 'w', kind: 'weave', name: 'File w', thumbnailUrl: null, viewedAt: '2026-12-01T10:00:00Z' },
    ]);
  });

  it('drops rows of an unknown kind or with missing fields', () => {
    // result
    expect(toRecentFiles([row('a', '2026-12-01T10:00:00Z', { kind: 'video' }), { key: 'b' }])).toEqual([]);
  });

  it('keeps only the thirty newest', () => {
    // before
    const rows = Array.from({ length: 35 }, (_, index) => row(String(index), `2026-12-01T10:${String(index).padStart(2, '0')}:00Z`));

    // result
    expect(toRecentFiles(rows)).toHaveLength(30);
  });

  it('returns nothing for a response that is not a list', () => {
    // result
    expect(toRecentFiles({ error: 'nope' })).toEqual([]);
  });
});
