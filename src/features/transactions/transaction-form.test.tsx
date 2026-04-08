import { fireEvent, render, waitFor } from '@testing-library/react-native';

import { toCategoryRows } from '@/src/constants/categories';
import { TransactionForm } from '@/src/features/transactions/transaction-form';
import type { TransactionFormValues } from '@/src/features/transactions/validation';

describe('TransactionForm', () => {
  it('submits valid values', async () => {
    const categories = toCategoryRows(new Date('2026-04-01T00:00:00.000Z'));
    const onSubmit = jest.fn();
    const initialValues: TransactionFormValues = {
      amount: '25.00',
      categoryId: 'food',
      note: 'Lunch',
      occurredAt: '2026-04-15T00:00:00.000Z',
      type: 'expense',
    };

    const { getByDisplayValue, getByPlaceholderText, getByText } = render(
      <TransactionForm
        categories={categories}
        initialValues={initialValues}
        onSubmit={onSubmit}
        submitLabel="Save transaction"
        subtitle="Keep your monthly summary sharp."
        title="New entry"
      />
    );

    fireEvent.changeText(getByDisplayValue('25.00'), '75.40');
    fireEvent.changeText(getByPlaceholderText('Quick note about this transaction'), 'Dinner with team');
    fireEvent.press(getByText('Save transaction'));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          amount: '75.40',
          categoryId: 'food',
          note: 'Dinner with team',
          type: 'expense',
        })
      );
    });
  });
});
