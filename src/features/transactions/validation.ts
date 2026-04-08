import { z } from 'zod';

import { parseAmountInput } from '@/src/lib/money';
import type { TransactionDraft } from '@/src/types/models';

export const transactionFormSchema = z.object({
  type: z.enum(['income', 'expense']),
  amount: z
    .string()
    .trim()
    .min(1, 'Amount is required')
    .refine((value) => parseAmountInput(value) > 0, 'Enter a valid amount'),
  categoryId: z.string().min(1, 'Select a category'),
  occurredAt: z
    .string()
    .min(1, 'Choose a date')
    .refine((value) => !Number.isNaN(Date.parse(value)), 'Choose a valid date'),
  note: z.string().max(200, 'Keep notes within 200 characters'),
});

export type TransactionFormValues = z.infer<typeof transactionFormSchema>;

export function toTransactionDraft(values: TransactionFormValues): TransactionDraft {
  return {
    type: values.type,
    amountMinor: parseAmountInput(values.amount),
    categoryId: values.categoryId,
    occurredAt: values.occurredAt,
    note: values.note?.trim() ? values.note.trim() : null,
  };
}
