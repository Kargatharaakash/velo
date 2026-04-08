import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import { CATEGORY_COLOR_PRESETS, CATEGORY_ICON_OPTIONS } from '@/src/constants/categories';
import { AppText } from '@/src/components/ui/app-text';
import { CategoryPill } from '@/src/components/ui/category-pill';
import { EmptyState } from '@/src/components/ui/empty-state';
import { FintechScreen } from '@/src/components/ui/fintech-screen';
import { VeloAppBar } from '@/src/components/ui/velo-app-bar';
import { SegmentedControl } from '@/src/components/ui/segmented-control';
import { SurfaceCard } from '@/src/components/ui/surface-card';
import { useFinanceData } from '@/src/hooks/use-finance-data';
import { useSQLiteContext } from '@/src/lib/sqlite';
import { formatMinorUnits } from '@/src/lib/money';
import { useAppBootstrap } from '@/src/providers/app-provider';
import { createCustomCategory, deleteCategory, updateCategory } from '@/src/storage/repositories/category-repository';
import type { Category, TransactionType } from '@/src/types/models';

export function CategoriesScreen() {
  const db = useSQLiteContext();
  const { theme, bumpRefreshToken } = useAppBootstrap();
  const { categories, monthTransactions } = useFinanceData();
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');
  const [draftKind, setDraftKind] = useState<TransactionType>('expense');
  const [draftIcon, setDraftIcon] = useState<string>(CATEGORY_ICON_OPTIONS[0]);
  const [draftColor, setDraftColor] = useState<string>('violet');

  const monthlyTotals = useMemo(() => {
    const totals = new Map<string, number>();

    for (const transaction of monthTransactions) {
      totals.set(transaction.categoryId, (totals.get(transaction.categoryId) ?? 0) + transaction.amountMinor);
    }

    return totals;
  }, [monthTransactions]);

  const grouped = useMemo(
    () => ({
      income: categories.filter((category) => category.kind === 'income'),
      expense: categories.filter((category) => category.kind === 'expense'),
    }),
    [categories]
  );

  const saveCategory = async () => {
    if (!draftName.trim()) {
      return;
    }

    const input = {
      colorToken: draftColor,
      iconKey: draftIcon,
      kind: draftKind,
      name: draftName,
    };

    if (editingCategoryId) {
      await updateCategory(db, editingCategoryId, input);
    } else {
      await createCustomCategory(db, input);
    }

    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    closeComposer();
    bumpRefreshToken();
  };

  const closeComposer = () => {
    setIsComposerOpen(false);
    setEditingCategoryId(null);
    setDraftName('');
    setDraftKind('expense');
    setDraftIcon(CATEGORY_ICON_OPTIONS[0]);
    setDraftColor('violet');
  };

  const openComposer = (category?: Category) => {
    if (category) {
      setEditingCategoryId(category.id);
      setDraftName(category.name);
      setDraftKind(category.kind);
      setDraftIcon(category.iconKey);
      setDraftColor(category.colorToken);
    }
    setIsComposerOpen(true);
  };

  const initiateDelete = (id: string) => {
    Alert.alert('Delete Category', 'Transactions in this category will become uncategorized.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteCategory(db, id);
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          bumpRefreshToken();
        },
      },
    ]);
  };

  return (
    <>
      <FintechScreen
        header={
          <VeloAppBar 
            title="Categories" 
            subtitle="Organize income and expenses" 
            rightActions={[
              { icon: 'add-outline', onPress: () => setIsComposerOpen(true) }
            ]}
          />
        }
      >

        <SurfaceCard style={styles.groupCard}>
          <View style={styles.groupHeader}>
            <AppText variant="section">Overview</AppText>
            <AppText tone="muted" variant="caption">
              {categories.length} total
            </AppText>
          </View>
          <View style={styles.overviewRow}>
            <View style={[styles.overviewMetric, { backgroundColor: theme.colors.surfaceSoft }]}>
              <AppText tone="muted" variant="caption">
                Income
              </AppText>
              <AppText variant="label">{grouped.income.length}</AppText>
            </View>
            <View style={[styles.overviewMetric, { backgroundColor: theme.colors.surfaceSoft }]}>
              <AppText tone="muted" variant="caption">
                Expense
              </AppText>
              <AppText variant="label">{grouped.expense.length}</AppText>
            </View>
            <View style={[styles.overviewMetric, { backgroundColor: theme.colors.surfaceSoft }]}>
              <AppText tone="muted" variant="caption">
                Active
              </AppText>
              <AppText variant="label">{monthlyTotals.size}</AppText>
            </View>
          </View>
        </SurfaceCard>

        {categories.length === 0 ? (
          <EmptyState
            actionLabel="Create category"
            description="Set up categories for spending and income to unlock visual summaries."
            icon="shapes-outline"
            onAction={() => setIsComposerOpen(true)}
            title="No categories yet"
          />
        ) : (
          <>
            <SurfaceCard style={styles.groupCard}>
              <View style={styles.groupHeader}>
                <AppText variant="section">Income categories</AppText>
                <AppText tone="muted" variant="caption">
                  {grouped.income.length} total
                </AppText>
              </View>
              {grouped.income.map((category) => (
                <CategoryPill
                  category={category}
                  key={category.id}
                  onPress={() => openComposer(category)}
                  subtitle={
                    monthlyTotals.has(category.id)
                      ? `${formatMinorUnits(monthlyTotals.get(category.id) ?? 0)} this month`
                      : category.isDefault
                        ? 'Ready for new income'
                        : 'Tap to manage'
                  }
                />
              ))}
            </SurfaceCard>

            <SurfaceCard style={styles.groupCard}>
              <View style={styles.groupHeader}>
                <AppText variant="section">Expense categories</AppText>
                <AppText tone="muted" variant="caption">
                  {grouped.expense.length} total
                </AppText>
              </View>
              {grouped.expense.map((category) => (
                <CategoryPill
                  category={category}
                  key={category.id}
                  onPress={() => openComposer(category)}
                  subtitle={
                    monthlyTotals.has(category.id)
                      ? `${formatMinorUnits(monthlyTotals.get(category.id) ?? 0)} this month`
                      : category.isDefault
                        ? 'Waiting for activity'
                        : 'Tap to manage'
                  }
                />
              ))}
            </SurfaceCard>
          </>
        )}
      </FintechScreen>

      <Modal animationType="slide" transparent visible={isComposerOpen}>
        <View style={[styles.modalBackdrop, { backgroundColor: theme.colors.backdrop }]}>
          <KeyboardAvoidingView
            behavior={Platform.select({ ios: 'padding', android: undefined })}
            style={styles.modalKeyboard}>
            <ScrollView bounces={false} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              <SurfaceCard style={styles.modalCard}>
                <View style={styles.groupHeader}>
                  <View style={styles.modalHeading}>
                    <AppText variant="section">Create custom category</AppText>
                    <AppText tone="muted" variant="caption">
                      Keep labels short and recognizable.
                    </AppText>
                  </View>
                  <Pressable onPress={() => setIsComposerOpen(false)}>
                    <Ionicons color={theme.colors.textMuted} name="close" size={22} />
                  </Pressable>
                </View>

                <View style={styles.modalField}>
                  <AppText variant="label">Name</AppText>
                  <TextInput
                    onChangeText={setDraftName}
                    placeholder="Examples: Pets, Coffee, Side project"
                    placeholderTextColor={theme.colors.placeholder}
                    style={[
                      styles.input,
                      {
                        backgroundColor: theme.colors.input,
                        borderColor: theme.colors.border,
                        color: theme.colors.textPrimary,
                      },
                    ]}
                    value={draftName}
                  />
                </View>

                <View style={styles.modalField}>
                  <AppText variant="label">Kind</AppText>
                  <SegmentedControl<TransactionType>
                    onChange={setDraftKind}
                    options={[
                      { label: 'Income', value: 'income' },
                      { label: 'Expense', value: 'expense' },
                    ]}
                    value={draftKind}
                  />
                </View>

                <View style={styles.modalField}>
                  <AppText variant="label">Icon</AppText>
                  <View style={styles.optionGrid}>
                    {CATEGORY_ICON_OPTIONS.map((icon) => (
                      <Pressable
                        key={icon}
                        onPress={() => setDraftIcon(icon)}
                        style={[
                          styles.optionCard,
                          {
                            backgroundColor: draftIcon === icon ? theme.colors.surface : theme.colors.surfaceSoft,
                            borderColor: draftIcon === icon ? theme.colors.tint : theme.colors.borderSoft,
                          },
                        ]}>
                        <Ionicons color={theme.colors.textPrimary} name={icon as never} size={18} />
                      </Pressable>
                    ))}
                  </View>
                </View>

                <View style={styles.modalField}>
                  <AppText variant="label">Color</AppText>
                  <View style={styles.optionGrid}>
                    {Object.entries(CATEGORY_COLOR_PRESETS).map(([key, value]) => (
                      <Pressable
                        key={key}
                        onPress={() => setDraftColor(key)}
                        style={[
                          styles.colorSwatch,
                          {
                            backgroundColor: value,
                            borderColor: draftColor === key ? theme.colors.textPrimary : 'transparent',
                          },
                        ]}
                      />
                    ))}
                  </View>
                </View>

                <View
                  style={[
                    styles.previewCard,
                    {
                      backgroundColor: theme.colors.surfaceSoft,
                      borderColor: theme.colors.borderSoft,
                    },
                  ]}>
                  <CategoryPill
                    category={{
                      colorToken: draftColor,
                      createdAt: '',
                      iconKey: draftIcon,
                      id: 'preview',
                      isDefault: false,
                      kind: draftKind,
                      name: draftName.trim() || 'Preview category',
                      updatedAt: '',
                    }}
                    subtitle={draftKind === 'income' ? 'Income preview' : 'Expense preview'}
                  />
                </View>

                <View style={styles.modalActions}>
                  {editingCategoryId && (
                    <Pressable
                      onPress={() => {
                        setIsComposerOpen(false);
                        initiateDelete(editingCategoryId);
                      }}
                      style={[styles.deleteActionButton, { borderColor: theme.colors.borderSoft }]}>
                      <Ionicons color={theme.colors.expense} name="trash-outline" size={20} />
                    </Pressable>
                  )}
                  <Pressable
                    disabled={!draftName.trim()}
                    onPress={saveCategory}
                    style={[
                      styles.saveButton,
                      {
                        backgroundColor: draftName.trim() ? theme.colors.textPrimary : theme.colors.surfaceSoft,
                        opacity: draftName.trim() ? 1 : 0.5,
                        flex: 1,
                      },
                    ]}>
                    <AppText
                      style={{
                        color: draftName.trim() ? (theme.isDark ? '#050816' : '#ffffff') : theme.colors.textMuted,
                      }}
                      variant="label">
                      {editingCategoryId ? 'Update category' : 'Save category'}
                    </AppText>
                  </Pressable>
                </View>
              </SurfaceCard>
            </ScrollView>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  addButton: {
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  groupCard: {
    gap: 12,
  },
  overviewRow: {
    flexDirection: 'row',
    gap: 10,
  },
  overviewMetric: {
    borderRadius: 18,
    flex: 1,
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 14,
  },
  groupHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: 16,
  },
  modalKeyboard: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalCard: {
    gap: 16,
    paddingBottom: 24,
  },
  modalHeading: {
    flex: 1,
    gap: 4,
  },
  modalField: {
    gap: 8,
  },
  input: {
    borderRadius: 18,
    borderWidth: 1,
    fontFamily: 'Manrope_500Medium',
    minHeight: 52,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  optionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  optionCard: {
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  colorSwatch: {
    borderRadius: 999,
    borderWidth: 3,
    height: 34,
    width: 34,
  },
  previewCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 12,
  },
  saveButton: {
    alignItems: 'center',
    borderRadius: 18,
    minHeight: 52,
    justifyContent: 'center',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
  },
  deleteActionButton: {
    alignItems: 'center',
    borderRadius: 18,
    borderWidth: 1,
    height: 52,
    justifyContent: 'center',
    width: 64,
  },
});
