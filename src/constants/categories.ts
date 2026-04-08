import type { Category, Transaction } from '@/src/types/models';
import { createId } from '@/src/lib/id';
import { toStorageDate } from '@/src/lib/date';

export const CATEGORY_COLOR_PRESETS = {
  amber: '#f59e0b',
  coral: '#fb7185',
  emerald: '#34d399',
  indigo: '#818cf8',
  rose: '#fb7185',
  sky: '#38bdf8',
  teal: '#2dd4bf',
  violet: '#a78bfa',
} as const;

export const CATEGORY_ICON_OPTIONS = [
  'cash-outline',
  'wallet-outline',
  'card-outline',
  'restaurant-outline',
  'airplane-outline',
  'film-outline',
  'fitness-outline',
  'receipt-outline',
  'briefcase-outline',
  'sparkles-outline',
] as const;

type SeedCategory = Pick<Category, 'id' | 'name' | 'kind' | 'iconKey' | 'colorToken' | 'isDefault'>;

export const DEFAULT_CATEGORIES: SeedCategory[] = [
  { id: 'salary', name: 'Salary', kind: 'income', iconKey: 'briefcase-outline', colorToken: 'emerald', isDefault: true },
  { id: 'freelance', name: 'Freelance', kind: 'income', iconKey: 'sparkles-outline', colorToken: 'sky', isDefault: true },
  { id: 'bonus', name: 'Bonus', kind: 'income', iconKey: 'cash-outline', colorToken: 'indigo', isDefault: true },
  { id: 'food', name: 'Food', kind: 'expense', iconKey: 'restaurant-outline', colorToken: 'amber', isDefault: true },
  { id: 'travel', name: 'Travel', kind: 'expense', iconKey: 'airplane-outline', colorToken: 'violet', isDefault: true },
  { id: 'shopping', name: 'Shopping', kind: 'expense', iconKey: 'card-outline', colorToken: 'rose', isDefault: true },
  { id: 'bills', name: 'Bills', kind: 'expense', iconKey: 'receipt-outline', colorToken: 'sky', isDefault: true },
  { id: 'health', name: 'Health', kind: 'expense', iconKey: 'fitness-outline', colorToken: 'teal', isDefault: true },
  { id: 'remittance', name: 'Remittance', kind: 'expense', iconKey: 'paper-plane-outline', colorToken: 'indigo', isDefault: true },
];

export function toCategoryRows(date = new Date()): Category[] {
  const timestamp = toStorageDate(date);

  return DEFAULT_CATEGORIES.map((category) => ({
    ...category,
    createdAt: timestamp,
    updatedAt: timestamp,
  }));
}

export function createDemoTransactions(date = new Date()): Transaction[] {
  const year = date.getFullYear();
  const month = date.getMonth();

  const createTransaction = (
    type: Transaction['type'],
    amountMinor: number,
    categoryId: string,
    day: number,
    note: string
  ): Transaction => {
    const occurredAt = toStorageDate(new Date(year, month, day, 9, 30));

    return {
      id: createId(categoryId),
      type,
      amountMinor,
      categoryId,
      occurredAt,
      note,
      createdAt: occurredAt,
      updatedAt: occurredAt,
    };
  };

  return [
    createTransaction('income', 365000, 'salary', 1, 'Monthly salary payout'),
    createTransaction('income', 82000, 'freelance', 6, 'Landing page sprint'),
    createTransaction('income', 42000, 'bonus', 12, 'Performance bonus'),
    createTransaction('expense', 4850, 'food', 2, 'Lunch with team'),
    createTransaction('expense', 14900, 'shopping', 5, 'Headphones'),
    createTransaction('expense', 8900, 'bills', 8, 'Electricity bill'),
    createTransaction('expense', 24600, 'travel', 14, 'Weekend flight'),
    createTransaction('expense', 6200, 'health', 17, 'Gym membership'),
    createTransaction('expense', 7350, 'food', 20, 'Groceries'),
    createTransaction('expense', 5800, 'shopping', 23, 'Workspace accessories'),
    createTransaction('expense', 4200, 'bills', 25, 'Internet bill'),
  ];
}
