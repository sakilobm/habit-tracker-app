import { useCallback, useEffect } from 'react';
import * as Haptics from 'expo-haptics';
import { useHabitStore } from '../../habits/stores/habitStore';
import { useSettingsStore } from '../stores/settingsStore';

/**
 * Headless Hook: Archived Habits Screen
 * Manages archived habit list loading, restore, and permanent delete actions.
 */
export function useArchivedHabitsScreen() {
  const archivedHabits = useHabitStore((s) => s.archivedHabits);
  const loadArchivedHabits = useHabitStore((s) => s.loadArchivedHabits);
  const restoreHabit = useHabitStore((s) => s.restoreHabit);
  const deleteHabit = useHabitStore((s) => s.deleteHabit);
  const accentColor = useSettingsStore((s) => s.accentColor);
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);

  useEffect(() => {
    loadArchivedHabits();
  }, [loadArchivedHabits]);

  const handleRestore = useCallback(
    (habitId: string) => {
      if (hapticsEnabled) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      restoreHabit(habitId);
    },
    [hapticsEnabled, restoreHabit]
  );

  const handleDelete = useCallback(
    (habitId: string) => {
      if (hapticsEnabled) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      deleteHabit(habitId);
    },
    [hapticsEnabled, deleteHabit]
  );

  return {
    archivedHabits,
    accentColor,
    handleRestore,
    handleDelete,
  };
}
