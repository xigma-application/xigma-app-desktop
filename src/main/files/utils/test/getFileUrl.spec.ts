import { describe, expect, it } from 'vitest';

import { getFileUrl } from '../getFileUrl';

describe('getFileUrl', () => {
  it('opens a Design file in Design', () => {
    // result
    expect(getFileUrl({ key: 'd1', kind: 'design', name: 'Hero' })).toBe('http://localhost:7710/design/d1/Hero');
  });

  it('opens a XigJam file on the board', () => {
    // result
    expect(getFileUrl({ key: 'k 1', kind: 'jam', name: 'Retro' })).toBe('http://localhost:7711/board/k%201/Retro');
  });

  it('opens a Weave file in Weave', () => {
    // result
    expect(getFileUrl({ key: 'w1', kind: 'weave', name: 'Moodboard' })).toBe('http://localhost:7719/weave/w1/Moodboard');
  });

  it('turns every character but letters and digits into a dash, as in Figma', () => {
    // result
    expect(getFileUrl({ key: 'p1', kind: 'slides', name: 'Untitled (Copy)' })).toBe('http://localhost:7714/slides/p1/Untitled--Copy-');
  });
});
