// "Shift+Y" with the platform's command key: ⇧⌘Y on macOS, Ctrl+Shift+Y elsewhere.
export const getShortcutLabel = (platform: NodeJS.Platform, key: string): string =>
  platform === 'darwin' ? `⇧⌘${key}` : `Ctrl+Shift+${key}`;
