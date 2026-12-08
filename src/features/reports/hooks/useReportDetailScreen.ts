import { useCallback, useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { format, subDays } from 'date-fns';
import * as Haptics from 'expo-haptics';
import { useHabitStore } from '../../habits/stores/habitStore';
import { habitRepository } from '../../../services/db/habitRepository';
import { sortHabitsByOrder, useSettingsStore } from '../../settings/stores/settingsStore';
import {
  computeRangeReport,
  ReportPresetKey,
  resolveReportWindow,
} from '../utils/reportAnalytics';

/**
 * Headless Hook: Overview & Custom Range Report Detail Screen
 * Powers Last 7 days, Last 30 days, Last 12 months, and Custom date range views.
 */
export function useReportDetailScreen(
  presetParam?: string,
  startParam?: string,
  endParam?: string
) {
  const router = useRouter();
  const habitsRaw = useHabitStore((s) => s.habits);
  const habitOrder = useSettingsStore((s) => s.habitOrder);
  const habitCategories = useSettingsStore((s) => s.habitCategories);
  const accentColor = useSettingsStore((s) => s.accentColor);
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);

  const [selectedBarIdx, setSelectedBarIdx] = useState<number | null>(null);

  const preset: ReportPresetKey =
    presetParam === '30d' || presetParam === '12m' || presetParam === 'custom'
      ? presetParam
      : '7d';

  const habits = useMemo(
    () => sortHabitsByOrder(habitsRaw, habitOrder),
    [habitsRaw, habitOrder]
  );

  const report = useMemo(() => {
    const win = resolveReportWindow(preset, startParam, endParam);
    // Fetch logs covering both the period and 112-day heatmap window so Perfect Days populates accurately
    const heatmapStart = subDays(win.endDate, 111);
    const queryStart = heatmapStart < win.startDate ? heatmapStart : win.startDate;

    const logs = habitRepository.getLogsBetween(
      format(queryStart, 'yyyy-MM-dd'),
      format(win.endDate, 'yyyy-MM-dd')
    );

    return computeRangeReport(
      habits,
      logs,
      preset,
      win.startDate,
      win.endDate,
      win.title,
      win.subtitle,
      habitCategories
    );
  }, [habits, habitCategories, preset, startParam, endParam]);

  const handleSelectBar = useCallback(
    (idx: number) => {
      if (hapticsEnabled) void Haptics.selectionAsync();
      setSelectedBarIdx((prev) => (prev === idx ? null : idx));
    },
    [hapticsEnabled]
  );

  const handlePressHabit = useCallback(
    (habitId: string) => {
      if (hapticsEnabled) void Haptics.selectionAsync();
      useHabitStore.getState().setActiveHabitForStats(habitId);
      router.push('/stats');
    },
    [hapticsEnabled, router]
  );

  const selectedBar =
    selectedBarIdx !== null && report.activityBars[selectedBarIdx]
      ? report.activityBars[selectedBarIdx]
      : null;

  return {
    accentColor,
    preset,
    report,
    selectedBarIdx,
    selectedBar,
    handleSelectBar,
    handlePressHabit,
  };
}
