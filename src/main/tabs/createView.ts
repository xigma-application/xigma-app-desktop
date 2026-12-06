import { WebContentsView } from 'electron';

import { BACKGROUND } from './constants';

export const createView = (preload: string, background = BACKGROUND): WebContentsView => {
  const view = new WebContentsView({ webPreferences: { contextIsolation: true, nodeIntegration: false, preload, sandbox: true } });
  view.setBackgroundColor(background);
  return view;
};
