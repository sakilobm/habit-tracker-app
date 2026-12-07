import { useCallback, useMemo, useState } from 'react';
import * as Haptics from 'expo-haptics';
import { HabitCategoryItem, useSettingsStore } from '../stores/settingsStore';
import {
  CATEGORY_COLOR_CHOICES,
  CATEGORY_ICON_CHOICES,
  POPULAR_CATEGORIES,
} from '../constants/accountFeatureOptions';

export type CategoriesSheetType = null | 'popular' | 'custom';

/**
 * Headless Hook: Habit Categories Management Screen
 * Handles Popular Categories multi-select sheet, Custom Category creator, and category deletion.
 */
export function useCategoriesScreen() {
  const accentColor = useSettingsStore((s) => s.accentColor);
  const categories = useSettingsStore((s) => s.habitCategories);
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);

  const [activeSheet, setActiveSheet] = useState<CategoriesSheetType>(null);
  const [selectedPopularIds, setSelectedPopularIds] = useState<string[]>([]);
  const [customName, setCustomName] = useState('');
  const [customIcon, setCustomIcon] = useState<string>(CATEGORY_ICON_CHOICES[0]);
  const [customColorIdx, setCustomColorIdx] = useState(0);

  const buzz = useCallback(() => {
    if (hapticsEnabled) void Haptics.selectionAsync();
  }, [hapticsEnabled]);

  const existingIds = useMemo(() => new Set(categories.map((c) => c.id)), [categories]);

  const openPopularSheet = useCallback(() => {
    buzz();
    setSelectedPopularIds([]);
    setActiveSheet('popular');
  }, [buzz]);

  const openCustomSheet = useCallback(() => {
    buzz();
    setCustomName('');
    setCustomIcon(CATEGORY_ICON_CHOICES[0]);
    setCustomColorIdx(0);
    setActiveSheet('custom');
  }, [buzz]);

  const closeSheet = useCallback(() => {
    setActiveSheet(null);
  }, []);

  const togglePopularId = useCallback(
    (id: string) => {
      buzz();
      setSelectedPopularIds((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
      );
    },
    [buzz]
  );

  const confirmPopularCategories = useCallback(() => {
    if (selectedPopularIds.length === 0) return;
    if (hapticsEnabled) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    const { habitCategories, updateSetting } = useSettingsStore.getState();
    const currentSet = new Set(habitCategories.map((c) => c.id));
    const additions: HabitCategoryItem[] = POPULAR_CATEGORIES.filter(
      (p) => selectedPopularIds.includes(p.id) && !currentSet.has(p.id)
    ).map((p) => ({
      id: p.id,
      name: p.name,
      description: p.description,
      icon: p.icon,
      color: p.color,
      bgTint: p.bgTint,
    }));

    updateSetting('habitCategories', [...habitCategories, ...additions]);
    setActiveSheet(null);
  }, [selectedPopularIds, hapticsEnabled]);

  const createCustomCategory = useCallback(() => {
    const trimmed = customName.trim();
    if (!trimmed) return;
    if (hapticsEnabled) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    const palette = CATEGORY_COLOR_CHOICES[customColorIdx] ?? CATEGORY_COLOR_CHOICES[0];
    const nextItem: HabitCategoryItem = {
      id: `cat_${Date.now()}`,
      name: trimmed,
      description: 'Custom habit group',
      icon: customIcon,
      color: palette.color,
      bgTint: palette.bgTint,
    };
    const { habitCategories, updateSetting } = useSettingsStore.getState();
    updateSetting('habitCategories', [...habitCategories, nextItem]);
    setActiveSheet(null);
  }, [customName, customIcon, customColorIdx, hapticsEnabled]);

  const removeCategory = useCallback(
    (id: string) => {
      buzz();
      const { habitCategories, updateSetting } = useSettingsStore.getState();
      updateSetting(
        'habitCategories',
        habitCategories.filter((c) => c.id !== id)
      );
    },
    [buzz]
  );

  return {
    accentColor,
    categories,
    existingIds,
    activeSheet,
    selectedPopularIds,
    customName,
    setCustomName,
    customIcon,
    setCustomIcon: (icon: string) => {
      buzz();
      setCustomIcon(icon);
    },
    customColorIdx,
    setCustomColorIdx: (idx: number) => {
      buzz();
      setCustomColorIdx(idx);
    },
    openPopularSheet,
    openCustomSheet,
    closeSheet,
    togglePopularId,
    confirmPopularCategories,
    createCustomCategory,
    removeCategory,
  };
}
