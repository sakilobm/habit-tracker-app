import { useCallback, useMemo, useState } from 'react';
import { addDays, format, startOfWeek, subDays } from 'date-fns';
import * as Haptics from 'expo-haptics';
import { useHabitStore } from '../../habits/stores/habitStore';
import { habitRepository } from '../../../services/db/habitRepository';
import { sortHabitsByOrder, useSettingsStore } from '../../settings/stores/settingsStore';
import { computeWeeklyReport } from '../utils/reportAnalytics';
import { useWeeklyReportSettings } from './useWeeklyReportSettings';

/**
 * Headless Hook: Weekly Report Screen
 * Calculates current/previous week analytics from SQLite logs, handles week navigation,
 * persists device-local weekly reflections, and exposes shared WeeklyReportSettings controls.
 */
export function useWeeklyReportScreen() {
  const habitsRaw = useHabitStore((s) => s.habits);
  const habitOrder = useSettingsStore((s) => s.habitOrder);
  const weeklyReflections = useSettingsStore((s) => s.weeklyReflections);
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);

  const weeklySettings = useWeeklyReportSettings();
  const [weekOffset, setWeekOffset] = useState(0); // 0 = current week, -1 = previous week...

  const habits = useMemo(
    () => sortHabitsByOrder(habitsRaw, habitOrder),
    [habitsRaw, habitOrder]
  );

  const currentWeekStart = useMemo(() => {
    const base = startOfWeek(new Date(), { weekStartsOn: 1 });
    return addDays(base, weekOffset * 7);
  }, [weekOffset]);

  const report = useMemo(() => {
    const curStartStr = format(currentWeekStart, 'yyyy-MM-dd');
    const curEndStr = format(addDays(currentWeekStart, 6), 'yyyy-MM-dd');
    const prevStart = subDays(currentWeekStart, 7);
    const prevStartStr = format(prevStart, 'yyyy-MM-dd');
    const prevEndStr = format(addDays(prevStart, 6), 'yyyy-MM-dd');

    const curLogs = habitRepository.getLogsBetween(curStartStr, curEndStr);
    const prevLogs = habitRepository.getLogsBetween(prevStartStr, prevEndStr);
    return computeWeeklyReport(habits, currentWeekStart, curLogs, prevLogs);
  }, [habits, currentWeekStart]);

  const reflectionText = weeklyReflections[report.weekKey] ?? '';

  const updateReflection = useCallback(
    (text: string) => {
      const current = useSettingsStore.getState().weeklyReflections;
      useSettingsStore.getState().updateSetting('weeklyReflections', {
        ...current,
        [report.weekKey]: text,
      });
    },
    [report.weekKey]
  );

  const goPrevWeek = useCallback(() => {
    if (hapticsEnabled) void Haptics.selectionAsync();
    setWeekOffset((prev) => prev - 1);
  }, [hapticsEnabled]);

  const goNextWeek = useCallback(() => {
    if (weekOffset >= 0) return;
    if (hapticsEnabled) void Haptics.selectionAsync();
    setWeekOffset((prev) => Math.min(0, prev + 1));
  }, [weekOffset, hapticsEnabled]);

  return {
    accentColor: weeklySettings.accentColor,
    canGoNextWeek: weekOffset < 0,
    report,
    reflectionText,
    updateReflection,
    goPrevWeek,
    goNextWeek,
    weeklySettings,
  };
}
