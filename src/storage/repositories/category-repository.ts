import type { SQLiteDatabase } from '@/src/lib/sqlite';

import type { Category } from '@/src/types/models';
import { createId } from '@/src/lib/id';
import { todayStorageDate } from '@/src/lib/date';

type CategoryRow = Omit<Category, 'isDefault'> & { isDefault: number };

function fromCategoryRow(row: CategoryRow): Category {
  return {
    ...row,
    isDefault: Boolean(row.isDefault),
  };
}

export async function listCategories(db: SQLiteDatabase) {
  const rows = await db.getAllAsync<CategoryRow>(
    'SELECT * FROM categories ORDER BY isDefault DESC, kind ASC, name ASC'
  );

  return rows.map(fromCategoryRow);
}

export async function countCategories(db: SQLiteDatabase) {
  const row = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) as count FROM categories');
  return row?.count ?? 0;
}

export async function upsertCategories(db: SQLiteDatabase, categories: Category[]) {
  for (const category of categories) {
    await db.runAsync(
      `INSERT OR REPLACE INTO categories
      (id, name, kind, iconKey, colorToken, isDefault, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        category.id,
        category.name,
        category.kind,
        category.iconKey,
        category.colorToken,
        category.isDefault ? 1 : 0,
        category.createdAt,
        category.updatedAt,
      ]
    );
  }
}

export async function createCustomCategory(
  db: SQLiteDatabase,
  input: Pick<Category, 'name' | 'kind' | 'iconKey' | 'colorToken'>
) {
  const timestamp = todayStorageDate();
  const category: Category = {
    id: createId('category'),
    name: input.name.trim(),
    kind: input.kind,
    iconKey: input.iconKey,
    colorToken: input.colorToken,
    isDefault: false,
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  await upsertCategories(db, [category]);

  return category;
}

export async function deleteCategory(db: SQLiteDatabase, id: string) {
  // Prevent deleting default categories to keep the app stable
  await db.runAsync('DELETE FROM categories WHERE id = ? AND isDefault = 0', [id]);
}

export async function updateCategory(
  db: SQLiteDatabase,
  id: string,
  input: Pick<Category, 'name' | 'kind' | 'iconKey' | 'colorToken'>
) {
  const timestamp = todayStorageDate();
  await db.runAsync(
    `UPDATE categories 
     SET name = ?, kind = ?, iconKey = ?, colorToken = ?, updatedAt = ?
     WHERE id = ? AND isDefault = 0`,
    [input.name.trim(), input.kind, input.iconKey, input.colorToken, timestamp, id]
  );
}

export async function removeCustomCategories(db: SQLiteDatabase) {
  await db.runAsync('DELETE FROM categories WHERE isDefault = 0');
}
