import { useCallback, useMemo, useState } from 'react';
import * as Haptics from 'expo-haptics';
import { useHabitStore } from '../../habits/stores/habitStore';
import { HabitCategoryItem, useSettingsStore } from '../stores/settingsStore';
import {
  CATEGORY_COLOR_CHOICES,
  CATEGORY_ICON_CHOICES,
  POPULAR_CATEGORIES,
} from '../constants/accountFeatureOptions';

export type CategoriesSheetType = null | 'popular' | 'custom';
export type CategoryFilterTab = 'all' | 'active' | 'archived';

/**
 * Headless Hook: Habit Categories Management Screen
 * Handles search, All/Active/Archived filtering, per-category habit counts,
 * Popular multi-select sheet, and Custom Create/Edit/Archive/Delete flows.
 */
export function useCategoriesScreen() {
  const accentColor = useSettingsStore((s) => s.accentColor);
  const categories = useSettingsStore((s) => s.habitCategories);
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);
  const habits = useHabitStore((s) => s.habits);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterTab, setFilterTab] = useState<CategoryFilterTab>('all');
  const [activeSheet, setActiveSheet] = useState<CategoriesSheetType>(null);
  const [selectedPopularIds, setSelectedPopularIds] = useState<string[]>([]);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [customName, setCustomName] = useState('');
  const [customIcon, setCustomIcon] = useState<string>(CATEGORY_ICON_CHOICES[0]);
  const [customColorIdx, setCustomColorIdx] = useState(0);

  const buzz = useCallback(() => {
    if (hapticsEnabled) void Haptics.selectionAsync();
  }, [hapticsEnabled]);

  const existingIds = useMemo(() => new Set(categories.map((c) => c.id)), [categories]);

  const editingCategory = useMemo(
    () => (editingCategoryId ? categories.find((c) => c.id === editingCategoryId) ?? null : null),
    [categories, editingCategoryId]
  );

  const habitCountsByCategory = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const h of habits) {
      const key = (h.category || '').trim().toLowerCase();
      if (key) counts[key] = (counts[key] || 0) + 1;
    }
    return counts;
  }, [habits]);

  const getHabitCountForCategory = useCallback(
    (cat: HabitCategoryItem) => {
      const byId = habitCountsByCategory[cat.id.toLowerCase()] ?? 0;
      const byName = habitCountsByCategory[cat.name.trim().toLowerCase()] ?? 0;
      return Math.max(byId, byName);
    },
    [habitCountsByCategory]
  );

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return categories.filter((cat) => {
      const isArchived = Boolean(cat.archived);
      if (filterTab === 'active' && isArchived) return false;
      if (filterTab === 'archived' && !isArchived) return false;
      if (!q) return true;
      return (
        cat.name.toLowerCase().includes(q) ||
        Boolean(cat.description && cat.description.toLowerCase().includes(q))
      );
    });
  }, [categories, filterTab, searchQuery]);

  const handleSelectFilterTab = useCallback(
    (tab: CategoryFilterTab) => {
      buzz();
      setFilterTab(tab);
    },
    [buzz]
  );

  const openPopularSheet = useCallback(() => {
    buzz();
    setEditingCategoryId(null);
    setSelectedPopularIds([]);
    setActiveSheet('popular');
  }, [buzz]);

  const openCustomSheet = useCallback(() => {
    buzz();
    setEditingCategoryId(null);
    setCustomName('');
    setCustomIcon(CATEGORY_ICON_CHOICES[0]);
    setCustomColorIdx(0);
    setActiveSheet('custom');
  }, [buzz]);

  const openEditSheet = useCallback(
    (cat: HabitCategoryItem) => {
      buzz();
      const matchedIdx = CATEGORY_COLOR_CHOICES.findIndex(
        (c) => c.color.toLowerCase() === cat.color.toLowerCase()
      );
      setEditingCategoryId(cat.id);
      setCustomName(cat.name);
      setCustomIcon(cat.icon || CATEGORY_ICON_CHOICES[0]);
      setCustomColorIdx(matchedIdx); // -1 preserves original palette unless user picks a new swatch
      setActiveSheet('custom');
    },
    [buzz]
  );

  const closeSheet = useCallback(() => {
    setActiveSheet(null);
    setEditingCategoryId(null);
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
      archived: false,
    }));

    updateSetting('habitCategories', [...habitCategories, ...additions]);
    setActiveSheet(null);
  }, [selectedPopularIds, hapticsEnabled]);

  const saveCustomCategory = useCallback(() => {
    const trimmed = customName.trim();
    if (!trimmed) return;
    if (hapticsEnabled) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    const { habitCategories, updateSetting } = useSettingsStore.getState();

    if (editingCategoryId) {
      const existing = habitCategories.find((c) => c.id === editingCategoryId);
      const pickedPalette =
        customColorIdx >= 0
          ? CATEGORY_COLOR_CHOICES[customColorIdx] ?? CATEGORY_COLOR_CHOICES[0]
          : existing
            ? { color: existing.color, bgTint: existing.bgTint }
            : CATEGORY_COLOR_CHOICES[0];

      updateSetting(
        'habitCategories',
        habitCategories.map((c) =>
          c.id === editingCategoryId
            ? {
                ...c,
                name: trimmed,
                icon: customIcon,
                color: pickedPalette.color,
                bgTint: pickedPalette.bgTint,
              }
            : c
        )
      );
      setActiveSheet(null);
      setEditingCategoryId(null);
      return;
    }

    const palette = CATEGORY_COLOR_CHOICES[Math.max(0, customColorIdx)] ?? CATEGORY_COLOR_CHOICES[0];
    const nextItem: HabitCategoryItem = {
      id: `cat_${Date.now()}`,
      name: trimmed,
      description: 'Custom habit group',
      icon: customIcon,
      color: palette.color,
      bgTint: palette.bgTint,
      archived: false,
    };
    updateSetting('habitCategories', [...habitCategories, nextItem]);
    setActiveSheet(null);
  }, [customName, customIcon, customColorIdx, editingCategoryId, hapticsEnabled]);

  const toggleArchiveCategory = useCallback(
    (id: string) => {
      buzz();
      const { habitCategories, updateSetting } = useSettingsStore.getState();
      updateSetting(
        'habitCategories',
        habitCategories.map((c) => (c.id === id ? { ...c, archived: !c.archived } : c))
      );
      setActiveSheet(null);
      setEditingCategoryId(null);
    },
    [buzz]
  );

  const removeCategory = useCallback(
    (id: string) => {
      buzz();
      const { habitCategories, updateSetting } = useSettingsStore.getState();
      updateSetting(
        'habitCategories',
        habitCategories.filter((c) => c.id !== id)
      );
      setActiveSheet(null);
      setEditingCategoryId(null);
    },
    [buzz]
  );

  return {
    accentColor,
    categories,
    filteredCategories,
    searchQuery,
    setSearchQuery,
    filterTab,
    setFilterTab: handleSelectFilterTab,
    getHabitCountForCategory,
    existingIds,
    activeSheet,
    editingCategory,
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
    openEditSheet,
    closeSheet,
    togglePopularId,
    confirmPopularCategories,
    saveCustomCategory,
    toggleArchiveCategory,
    removeCategory,
  };
}
