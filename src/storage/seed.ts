import type { SQLiteDatabase } from '@/src/lib/sqlite';

import { createDemoTransactions, toCategoryRows } from '@/src/constants/categories';
import { countCategories, removeCustomCategories, upsertCategories } from '@/src/storage/repositories/category-repository';
import { getSettings, updateLastSeedVersion } from '@/src/storage/repositories/settings-repository';
import { clearTransactions, countTransactions, saveTransaction } from '@/src/storage/repositories/transaction-repository';

export const SEED_VERSION = 1;

async function seedDefaultCategories(db: SQLiteDatabase) {
  await upsertCategories(db, toCategoryRows());
}

async function seedDemoTransactions(db: SQLiteDatabase) {
  for (const transaction of createDemoTransactions()) {
    await saveTransaction(
      db,
      {
        type: transaction.type,
        amountMinor: transaction.amountMinor,
        categoryId: transaction.categoryId,
        occurredAt: transaction.occurredAt,
        note: transaction.note,
      },
      transaction.id
    );
  }
}

export async function ensureSeedData(db: SQLiteDatabase) {
  const settings = await getSettings(db);
  const categoryCount = await countCategories(db);
  const transactionCount = await countTransactions(db);

  if (categoryCount === 0) {
    await seedDefaultCategories(db);
  }

  if (settings.lastSeedVersion < SEED_VERSION && transactionCount === 0) {
    await seedDemoTransactions(db);
    await updateLastSeedVersion(db, SEED_VERSION);
    return;
  }

  if (settings.lastSeedVersion < SEED_VERSION) {
    await updateLastSeedVersion(db, SEED_VERSION);
  }
}

export async function reseedDemoData(db: SQLiteDatabase) {
  await clearTransactions(db);
  await removeCustomCategories(db);
  await seedDefaultCategories(db);
  await seedDemoTransactions(db);
  await updateLastSeedVersion(db, SEED_VERSION);
}
