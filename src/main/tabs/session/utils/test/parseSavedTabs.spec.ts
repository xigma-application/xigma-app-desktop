import { describe, expect, it } from 'vitest';

import { parseSavedTabs } from '../parseSavedTabs';

const HOME = { kind: 'home', url: 'http://localhost:7705/drafts' };
const DESIGN = { kind: 'app', url: 'http://localhost:7710/design/d1/Hero' };

describe('parseSavedTabs', () => {
  it('reads the tabs and the active one', () => {
    // result
    expect(parseSavedTabs(JSON.stringify({ activeIndex: 1, tabs: [HOME, DESIGN, { kind: 'newTab', url: 'file:///x' }] }))).toEqual({
      activeIndex: 1,
      tabs: [HOME, DESIGN, { kind: 'newTab', url: '' }],
    });
  });

  it('puts Home first wherever it was saved', () => {
    // result
    expect(parseSavedTabs(JSON.stringify({ activeIndex: 0, tabs: [DESIGN, HOME] }))?.tabs).toEqual([HOME, DESIGN]);
  });

  it('drops tabs on urls that are no longer an app and unknown kinds', () => {
    // result
    expect(
      parseSavedTabs(
        JSON.stringify({ activeIndex: 0, tabs: [HOME, { kind: 'app', url: 'https://evil.example' }, { kind: 'video', url: '' }] }),
      )?.tabs,
    ).toEqual([HOME]);
  });

  it('keeps the active index inside the restored tabs', () => {
    // result
    expect([
      parseSavedTabs(JSON.stringify({ activeIndex: 9, tabs: [HOME, DESIGN] }))?.activeIndex,
      parseSavedTabs(JSON.stringify({ activeIndex: -3, tabs: [HOME] }))?.activeIndex,
      parseSavedTabs(JSON.stringify({ activeIndex: 'x', tabs: [HOME] }))?.activeIndex,
    ]).toEqual([1, 0, 0]);
  });

  it('gives nothing without a Home tab, for a broken file or a file of another shape', () => {
    // result
    expect([parseSavedTabs(JSON.stringify({ tabs: [DESIGN] })), parseSavedTabs('{nope'), parseSavedTabs('{"tabs":5}')]).toEqual([
      null,
      null,
      null,
    ]);
  });
});
