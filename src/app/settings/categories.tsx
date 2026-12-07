import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SettingsHeader } from '../../components/settings/SettingsHeader';
import {
  CategoriesActionSheets,
  CategoriesEmptyState,
  CategoryListRowCard,
} from '../../components/settings/CategoriesWidgets';
import { useCategoriesScreen } from '../../features/settings/hooks/useCategoriesScreen';
import { ACCENT_PALETTES } from '../../features/settings/stores/settingsStore';

/**
 * Declarative Habit Categories View Shell (< 150 lines)
 * Supports Empty state, Saved Categories list, Popular multi-select sheet & Custom Category creator.
 */
export default function CategoriesScreen() {
  const insets = useSafeAreaInsets();
  const {
    accentColor,
    categories,
    existingIds,
    activeSheet,
    selectedPopularIds,
    customName,
    setCustomName,
    customIcon,
    setCustomIcon,
    customColorIdx,
    setCustomColorIdx,
    openPopularSheet,
    openCustomSheet,
    closeSheet,
    togglePopularId,
    confirmPopularCategories,
    createCustomCategory,
    removeCategory,
  } = useCategoriesScreen();

  const accent = ACCENT_PALETTES[accentColor];

  return (
    <View style={styles.container}>
      <SettingsHeader title="Categories" />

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
        >
          <CategoryListRowCard categories={categories} onDelete={removeCategory} />

          <View style={styles.actionsWrap}>
            <Pressable
              onPress={openPopularSheet}
              style={({ pressed }) => [
                styles.primaryBtn,
                { backgroundColor: accent.primary },
                pressed && { opacity: 0.9 },
              ]}
            >
              <Ionicons name="layers-outline" size={18} color="#FFFFFF" />
              <Text style={styles.primaryTxt}>Add from popular</Text>
            </Pressable>

            <Pressable
              onPress={openCustomSheet}
              style={({ pressed }) => [styles.secondaryBtn, pressed && { opacity: 0.8 }]}
            >
              <Ionicons name="add" size={19} color="#0F172A" />
              <Text style={styles.secondaryTxt}>Create my own</Text>
            </Pressable>
          </View>
        </ScrollView>
      )}

      <CategoriesActionSheets
        activeSheet={activeSheet}
        accentColor={accentColor}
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
        onConfirmCustom={createCustomCategory}
        onClose={closeSheet}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F7FB' },
  actionsWrap: { paddingHorizontal: 16, marginTop: 18, gap: 10 },
  primaryBtn: {
    height: 50,
    borderRadius: 25,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryTxt: { fontSize: 15, fontWeight: '600', color: '#FFFFFF' },
  secondaryBtn: {
    height: 50,
    borderRadius: 25,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E8F0',
  },
  secondaryTxt: { fontSize: 15, fontWeight: '600', color: '#0F172A' },
});
