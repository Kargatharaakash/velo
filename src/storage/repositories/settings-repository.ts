import type { SQLiteDatabase } from '@/src/lib/sqlite';

import type { Settings, ThemePreference } from '@/src/types/models';

export async function getSettings(db: SQLiteDatabase): Promise<Settings> {
  const row = await db.getFirstAsync<Settings>(
    'SELECT themePreference, lastSeedVersion FROM settings WHERE id = 1'
  );

  return row ?? { themePreference: 'dark', lastSeedVersion: 0 };
}

export async function updateThemePreference(db: SQLiteDatabase, themePreference: ThemePreference) {
  await db.runAsync('UPDATE settings SET themePreference = ? WHERE id = 1', [themePreference]);
}

export async function updateLastSeedVersion(db: SQLiteDatabase, lastSeedVersion: number) {
  await db.runAsync('UPDATE settings SET lastSeedVersion = ? WHERE id = 1', [lastSeedVersion]);
}
