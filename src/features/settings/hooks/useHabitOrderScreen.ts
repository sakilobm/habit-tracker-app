import { useCallback, useRef } from 'react';
import * as Haptics from 'expo-haptics';
import { useHabitStore } from '../../habits/stores/habitStore';
import { sortHabitsByOrder, useSettingsStore } from '../stores/settingsStore';

/**
 * Headless Hook: Habit Order Screen
 * Snapshots current ordered habits once so UI-thread Reanimated slots drive 120 FPS
 * reordering with zero React re-renders during drag or drop, while persisting live to Home.
 */
export function useHabitOrderScreen() {
  const habits = useHabitStore((s) => s.habits);
  const habitOrder = useSettingsStore((s) => s.habitOrder);
  const accentColor = useSettingsStore((s) => s.accentColor);
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);

  const initialOrderedRef = useRef<typeof habits | null>(null);
  if (!initialOrderedRef.current || initialOrderedRef.current.length !== habits.length) {
    initialOrderedRef.current = sortHabitsByOrder(habits, habitOrder);
  }

  const orderedHabits = initialOrderedRef.current;

  const triggerPickupHaptic = useCallback(() => {
    if (hapticsEnabled) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, [hapticsEnabled]);

  const triggerSwapHaptic = useCallback(() => {
    if (hapticsEnabled) void Haptics.selectionAsync();
  }, [hapticsEnabled]);

  const commitSlotOrder = useCallback(
    (slotOfIndex: number[]) => {
      const pairs = orderedHabits.map((h, idx) => ({
        id: h.id,
        slot: slotOfIndex[idx] ?? idx,
      }));
      pairs.sort((a, b) => a.slot - b.slot);
      const nextIds = pairs.map((p) => p.id);
      useSettingsStore.getState().updateSetting('habitOrder', nextIds);
      if (hapticsEnabled) void Haptics.selectionAsync();
    },
    [orderedHabits, hapticsEnabled]
  );

  return {
    orderedHabits,
    accentColor,
    triggerPickupHaptic,
    triggerSwapHaptic,
    commitSlotOrder,
  };
}
