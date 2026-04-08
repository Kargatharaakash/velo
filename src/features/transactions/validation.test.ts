import { toTransactionDraft, transactionFormSchema } from '@/src/features/transactions/validation';

describe('transaction validation', () => {
  it('accepts a valid transaction payload', () => {
    const payload = transactionFormSchema.parse({
      amount: '200.50',
      categoryId: 'salary',
      note: 'Monthly income',
      occurredAt: '2026-04-01T00:00:00.000Z',
      type: 'income',
    });

    expect(toTransactionDraft(payload)).toMatchObject({
      amountMinor: 20050,
      categoryId: 'salary',
      note: 'Monthly income',
      type: 'income',
    });
  });

  it('rejects invalid amount input', () => {
    expect(() =>
      transactionFormSchema.parse({
        amount: '0',
        categoryId: 'food',
        note: '',
        occurredAt: '2026-04-01T00:00:00.000Z',
        type: 'expense',
      })
    ).toThrow('Enter a valid amount');
  });
});
