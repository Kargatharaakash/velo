import type { SQLiteDatabase } from '@/src/lib/sqlite';

export const DATABASE_NAME = 'finance-manager.db';

export async function migrateDbIfNeeded(db: SQLiteDatabase) {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      createdAt TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      kind TEXT NOT NULL,
      iconKey TEXT NOT NULL,
      colorToken TEXT NOT NULL,
      isDefault INTEGER NOT NULL DEFAULT 0,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY NOT NULL,
      type TEXT NOT NULL,
      amountMinor INTEGER NOT NULL,
      categoryId TEXT NOT NULL,
      occurredAt TEXT NOT NULL,
      note TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL,
      FOREIGN KEY(categoryId) REFERENCES categories(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY NOT NULL CHECK (id = 1),
      themePreference TEXT NOT NULL DEFAULT 'dark',
      lastSeedVersion INTEGER NOT NULL DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS idx_transactions_occured_at ON transactions (occurredAt DESC);
    CREATE INDEX IF NOT EXISTS idx_transactions_category ON transactions (categoryId);
    INSERT OR IGNORE INTO settings (id, themePreference, lastSeedVersion) VALUES (1, 'dark', 0);
  `);
}
