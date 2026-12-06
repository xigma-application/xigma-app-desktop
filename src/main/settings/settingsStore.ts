import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { app } from 'electron';

import { DEFAULT_SETTINGS, parseSettings, type TSettings } from './utils/parseSettings';

const getStorePath = (): string => path.join(app.getPath('userData'), 'settings.json');

export const loadSettings = (): TSettings => {
  try {
    return parseSettings(readFileSync(getStorePath(), 'utf8'));
  } catch {
    return DEFAULT_SETTINGS;
  }
};

export const saveSettings = (settings: TSettings): void => {
  try {
    writeFileSync(getStorePath(), JSON.stringify(settings));
  } catch {
    return;
  }
};
