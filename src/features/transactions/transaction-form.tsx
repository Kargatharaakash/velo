import { zodResolver } from '@hookform/resolvers/zod';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Controller, useForm } from 'react-hook-form';
import { useEffect, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

import { AppText } from '@/src/components/ui/app-text';
import { CategoryPill } from '@/src/components/ui/category-pill';
import { SegmentedControl } from '@/src/components/ui/segmented-control';
import { formatAmountInput } from '@/src/lib/money';
import { useAppBootstrap } from '@/src/providers/app-provider';
import type { Category, TransactionType } from '@/src/types/models';
import { transactionFormSchema, type TransactionFormValues } from '@/src/features/transactions/validation';

interface TransactionFormProps {
  categories: Category[];
  initialValues: TransactionFormValues;
  isSaving?: boolean;
  submitLabel: string;
  title: string;
  subtitle: string;
  onSubmit: (values: TransactionFormValues) => Promise<void>;
}

export function TransactionForm({
  categories,
  initialValues,
  isSaving = false,
  submitLabel,
  onSubmit,
}: TransactionFormProps) {
  const { theme } = useAppBootstrap();
  const [showDatePicker, setShowDatePicker] = useState(false);
  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
    setValue,
    watch,
  } = useForm<TransactionFormValues>({
    defaultValues: initialValues,
    resolver: zodResolver(transactionFormSchema),
  });
  const type = watch('type');
  const selectedCategoryId = watch('categoryId');

  const availableCategories = useMemo(
    () => categories.filter((category) => category.kind === type),
    [categories, type]
  );

  useEffect(() => {
    reset(initialValues);
  }, [initialValues, reset]);

  useEffect(() => {
    if (!availableCategories.some((category) => category.id === selectedCategoryId)) {
      setValue('categoryId', availableCategories[0]?.id ?? '');
    }
  }, [availableCategories, selectedCategoryId, setValue]);

  return (
    <KeyboardAvoidingView
      behavior={Platform.select({ ios: 'padding', android: undefined })}
      style={styles.flex}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        contentInsetAdjustmentBehavior="never"
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        
        <View style={styles.amountSection}>
          <AppText tone="muted" variant="label" style={styles.amountLabel}>AMOUNT</AppText>
          <Controller
            control={control}
            name="amount"
            render={({ field: { onChange, value } }) => (
              <TextInput
                autoFocus
                autoCorrect={false}
                inputMode="decimal"
                onChangeText={onChange}
                placeholder="0.00"
                placeholderTextColor={theme.colors.placeholder}
                style={[
                  styles.amountInput,
                  { color: theme.colors.textPrimary }
                ]}
                value={value}
              />
            )}
          />
          {errors.amount ? (
            <AppText tone="expense" variant="caption" style={styles.errorText}>
              {errors.amount.message}
            </AppText>
          ) : null}
        </View>

        <View style={styles.formContent}>
          <Controller
            control={control}
            name="type"
            render={({ field: { onChange, value } }) => (
              <View style={styles.field}>
                <AppText tone="muted" variant="caption" style={styles.fieldLabel}>TRANSACTION TYPE</AppText>
                <SegmentedControl<TransactionType>
                  onChange={onChange}
                  options={[
                    { label: 'Income', value: 'income' },
                    { label: 'Expense', value: 'expense' },
                  ]}
                  value={value}
                />
              </View>
            )}
          />

          <View style={styles.field}>
            <AppText tone="muted" variant="caption" style={styles.fieldLabel}>CATEGORY</AppText>
            <View style={styles.categoryGrid}>
              {availableCategories.map((category) => (
                <View key={category.id} style={styles.categoryWrap}>
                  <CategoryPill
                    category={category}
                    onPress={() => setValue('categoryId', category.id, { shouldValidate: true })}
                    selected={selectedCategoryId === category.id}
                  />
                </View>
              ))}
            </View>
          </View>

          <Controller
            control={control}
            name="occurredAt"
            render={({ field: { value } }) => (
              <View style={styles.field}>
                <AppText tone="muted" variant="caption" style={styles.fieldLabel}>DATE</AppText>
                <Pressable
                  onPress={() => setShowDatePicker(true)}
                  style={[
                    styles.dateTrigger,
                    {
                      backgroundColor: theme.colors.backgroundElevated,
                      borderColor: theme.colors.borderSoft,
                    },
                  ]}>
                  <AppText variant="label">{new Date(value).toLocaleDateString(undefined, { dateStyle: 'long' })}</AppText>
                  <Ionicons name="calendar-outline" size={18} color={theme.colors.textMuted} />
                </Pressable>
                {showDatePicker ? (
                  <DateTimePicker
                    display="default"
                    mode="date"
                    onChange={(_, date) => {
                      setShowDatePicker(false);
                      if (date) {
                        setValue('occurredAt', date.toISOString(), { shouldValidate: true });
                      }
                    }}
                    value={new Date(value)}
                  />
                ) : null}
              </View>
            )}
          />

          <Controller
            control={control}
            name="note"
            render={({ field: { onChange, value } }) => (
              <View style={styles.field}>
                <View style={styles.labelRow}>
                  <AppText tone="muted" variant="caption" style={styles.fieldLabel}>NOTE (OPTIONAL)</AppText>
                  <AppText tone="muted" variant="caption">{value.length}/200</AppText>
                </View>
                <TextInput
                  maxLength={200}
                  multiline
                  onChangeText={onChange}
                  placeholder="What was this for?"
                  placeholderTextColor={theme.colors.placeholder}
                  style={[
                    styles.noteInput,
                    {
                      backgroundColor: theme.colors.backgroundElevated,
                      borderColor: theme.colors.borderSoft,
                      color: theme.colors.textPrimary,
                    },
                  ]}
                  textAlignVertical="top"
                  value={value}
                />
              </View>
            )}
          />

          <Pressable
            disabled={isSaving}
            onPress={handleSubmit(async (values) => {
              await onSubmit(values);
            })}
            style={({ pressed }) => [
              styles.submit,
              {
                backgroundColor: theme.colors.textPrimary,
                opacity: pressed || isSaving ? 0.8 : 1,
              },
            ]}>
            <AppText style={{ color: theme.isDark ? '#000' : '#fff', fontWeight: 'bold' }} variant="label">
              {isSaving ? 'Processing...' : submitLabel}
            </AppText>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export const defaultTransactionFormValues: TransactionFormValues = {
  amount: formatAmountInput(0),
  categoryId: '',
  note: '',
  occurredAt: new Date().toISOString(),
  type: 'expense',
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  amountSection: {
    paddingVertical: 32,
    alignItems: 'center',
    gap: 8,
  },
  amountLabel: {
    letterSpacing: 2,
    opacity: 0.6,
  },
  amountInput: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 56,
    textAlign: 'center',
  },
  formContent: {
    gap: 24,
    paddingHorizontal: 4,
  },
  field: {
    gap: 10,
  },
  fieldLabel: {
    letterSpacing: 1,
    marginLeft: 4,
    fontWeight: '600',
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingRight: 4,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  categoryWrap: {
    width: '48%',
  },
  dateTrigger: {
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 52,
    paddingHorizontal: 16,
  },
  noteInput: {
    borderRadius: 14,
    borderWidth: 1,
    fontFamily: 'Manrope_500Medium',
    fontSize: 15,
    minHeight: 80,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  submit: {
    alignItems: 'center',
    borderRadius: 16,
    marginTop: 12,
    minHeight: 56,
    justifyContent: 'center',
  },
  errorText: {
    marginTop: 4,
  },
});
