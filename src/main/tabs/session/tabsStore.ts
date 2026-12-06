import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { app } from 'electron';

import { type TSavedTabs } from './types';
import { parseSavedTabs } from './utils/parseSavedTabs';

const SAVE_DELAY_MS = 500;

const getStorePath = (): string => path.join(app.getPath('userData'), 'tabs.json');

let saveTimer: NodeJS.Timeout | null = null;

export const loadTabs = (): Promise<TSavedTabs | null> => readFile(getStorePath(), 'utf8').then(parseSavedTabs, () => null);

// Tabs change on every title and load event; one write per quiet half second is enough.
export const saveTabs = (tabs: TSavedTabs): void => {
  if (saveTimer) {
    clearTimeout(saveTimer);
  }
  saveTimer = setTimeout(() => void writeFile(getStorePath(), JSON.stringify(tabs)).catch(() => undefined), SAVE_DELAY_MS);
};
