// The groups of the settings reset (display settings panel). "all" resets
// every group; workspace data, recent history and the Debug switch have their
// own controls and are never part of it.
export const SETTINGS_RESET_SCOPES = ["display", "keywords", "bridges", "screen"] as const;

export type SettingsResetScope = (typeof SETTINGS_RESET_SCOPES)[number];

/** The groups a reset button names (`data-ide-highlight-settings-reset`), or null for an unknown value. */
export function settingsResetScopesOf(value: string | undefined): SettingsResetScope[] | null {
  if (value === "all") return [...SETTINGS_RESET_SCOPES];
  return SETTINGS_RESET_SCOPES.find((scope) => scope === value) ? [value as SettingsResetScope] : null;
}
