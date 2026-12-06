export type TSettings = { showInMenuBar: boolean };

export const DEFAULT_SETTINGS: TSettings = { showInMenuBar: true };

// settings.json from the user data folder; anything missing or broken falls back to the defaults.
export const parseSettings = (json: string): TSettings => {
  try {
    const parsed = JSON.parse(json) as Partial<TSettings>;
    return { showInMenuBar: typeof parsed.showInMenuBar === 'boolean' ? parsed.showInMenuBar : DEFAULT_SETTINGS.showInMenuBar };
  } catch {
    return DEFAULT_SETTINGS;
  }
};
