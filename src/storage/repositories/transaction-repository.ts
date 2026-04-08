import type { SQLiteDatabase } from '@/src/lib/sqlite';

import type { Transaction, TransactionDraft } from '@/src/types/models';
import { createId } from '@/src/lib/id';
import { endOfMonthFromKey, startOfMonthFromKey, toMonthKey, todayStorageDate, toStorageDate } from '@/src/lib/date';

export async function listTransactionsByMonth(db: SQLiteDatabase, monthKey: string) {
  const start = toStorageDate(startOfMonthFromKey(monthKey));
  const end = toStorageDate(endOfMonthFromKey(monthKey));

  const rows = await db.getAllAsync<Transaction>(
    `
      SELECT * FROM transactions
      WHERE occurredAt BETWEEN ? AND ?
      ORDER BY occurredAt DESC, createdAt DESC
    `,
    [start, end]
  );

  return rows;
}

export async function listRecentTransactions(db: SQLiteDatabase, limit = 6) {
  return db.getAllAsync<Transaction>(
    'SELECT * FROM transactions ORDER BY occurredAt DESC, createdAt DESC LIMIT ?',
    [limit]
  );
}

export async function getLatestTransactionMonthKey(db: SQLiteDatabase) {
  const row = await db.getFirstAsync<Pick<Transaction, 'occurredAt'>>(
    'SELECT occurredAt FROM transactions ORDER BY occurredAt DESC, createdAt DESC LIMIT 1'
  );

  return row ? toMonthKey(row.occurredAt) : null;
}

export async function countTransactions(db: SQLiteDatabase) {
  const row = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) as count FROM transactions');
  return row?.count ?? 0;
}

export async function getTransactionById(db: SQLiteDatabase, id: string) {
  return db.getFirstAsync<Transaction>('SELECT * FROM transactions WHERE id = ?', [id]);
}

export async function saveTransaction(db: SQLiteDatabase, input: TransactionDraft, transactionId?: string) {
  const timestamp = todayStorageDate();
  const transaction: Transaction = {
    id: transactionId ?? createId('transaction'),
    type: input.type,
    amountMinor: input.amountMinor,
    categoryId: input.categoryId,
    occurredAt: input.occurredAt,
    note: input.note?.trim() ? input.note.trim() : null,
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  if (transactionId) {
    const existing = await getTransactionById(db, transactionId);
    transaction.createdAt = existing?.createdAt ?? timestamp;

    await db.runAsync(
      `
        UPDATE transactions
        SET type = ?, amountMinor = ?, categoryId = ?, occurredAt = ?, note = ?, updatedAt = ?
        WHERE id = ?
      `,
      [
        transaction.type,
        transaction.amountMinor,
        transaction.categoryId,
        transaction.occurredAt,
        transaction.note,
        transaction.updatedAt,
        transaction.id,
      ]
    );

    return transaction;
  }

  await db.runAsync(
    `
      INSERT INTO transactions
      (id, type, amountMinor, categoryId, occurredAt, note, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [
      transaction.id,
      transaction.type,
      transaction.amountMinor,
      transaction.categoryId,
      transaction.occurredAt,
      transaction.note,
      transaction.createdAt,
      transaction.updatedAt,
    ]
  );

  return transaction;
}

export async function deleteTransaction(db: SQLiteDatabase, id: string) {
  await db.runAsync('DELETE FROM transactions WHERE id = ?', [id]);
}

export async function clearTransactions(db: SQLiteDatabase) {
  await db.runAsync('DELETE FROM transactions');
}
