import React from 'react';
import { View, StyleSheet, ScrollView, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SettingsHeader } from '../../components/settings/SettingsHeader';
import {
  CategoriesActionSheets,
  CategoriesEmptyState,
  CategoriesGrid,
  CategoriesSearchAndFilterBar,
} from '../../components/settings/CategoriesWidgets';
import { useCategoriesScreen } from '../../features/settings/hooks/useCategoriesScreen';

/**
 * Declarative Habit Categories View Shell (< 150 lines)
 * Features top-right add action, search bar, All/Active/Archived filter pills,
 * 3-column category grid cards, and Create/Edit/Popular/Archive bottom sheets.
 */
export default function CategoriesScreen() {
  const insets = useSafeAreaInsets();
  const {
    accentColor,
    categories,
    filteredCategories,
    searchQuery,
    setSearchQuery,
    filterTab,
    setFilterTab,
    getHabitCountForCategory,
    existingIds,
    activeSheet,
    editingCategory,
    selectedPopularIds,
    customName,
    setCustomName,
    customIcon,
    setCustomIcon,
    customColorIdx,
    setCustomColorIdx,
    openPopularSheet,
    openCustomSheet,
    openEditSheet,
    closeSheet,
    togglePopularId,
    confirmPopularCategories,
    saveCustomCategory,
    toggleArchiveCategory,
    removeCategory,
  } = useCategoriesScreen();

  return (
    <View style={styles.container}>
      <SettingsHeader
        title="Categories"
        rightElement={
          <Pressable
            onPress={openCustomSheet}
            hitSlop={8}
            style={({ pressed }) => [styles.headerAddBtn, pressed && { opacity: 0.72 }]}
          >
            <Ionicons name="add" size={20} color="#0F172A" />
          </Pressable>
        }
      />

      {categories.length === 0 ? (
        <CategoriesEmptyState
          accentColor={accentColor}
          onStartPopular={openPopularSheet}
          onCreateOwn={openCustomSheet}
        />
      ) : (
        <ScrollView
          contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 20) + 28 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <CategoriesSearchAndFilterBar
            searchQuery={searchQuery}
            onChangeSearch={setSearchQuery}
            filterTab={filterTab}
            onSelectTab={setFilterTab}
            accentColor={accentColor}
          />

          <CategoriesGrid
            categories={filteredCategories}
            filterTab={filterTab}
            searchQuery={searchQuery}
            getHabitCount={getHabitCountForCategory}
            onEdit={openEditSheet}
          />
        </ScrollView>
      )}

      <CategoriesActionSheets
        activeSheet={activeSheet}
        accentColor={accentColor}
        editingCategory={editingCategory}
        existingIds={existingIds}
        selectedPopularIds={selectedPopularIds}
        customName={customName}
        customIcon={customIcon}
        customColorIdx={customColorIdx}
        onChangeCustomName={setCustomName}
        onSelectCustomIcon={setCustomIcon}
        onSelectCustomColor={setCustomColorIdx}
        onTogglePopularId={togglePopularId}
        onConfirmPopular={confirmPopularCategories}
        onConfirmCustom={saveCustomCategory}
        onSwitchToPopular={openPopularSheet}
        onToggleArchive={toggleArchiveCategory}
        onDelete={removeCategory}
        onClose={closeSheet}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F7FB' },
  headerAddBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F0F2F7',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
