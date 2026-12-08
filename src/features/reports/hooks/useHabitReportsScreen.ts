import { useCallback, useMemo, useState } from 'react';
import { addDays, format, subDays } from 'date-fns';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useSettingsStore } from '../../settings/stores/settingsStore';
import { formatWeeklySettingsSubtitle, ReportPresetKey } from '../utils/reportAnalytics';
import { useWeeklyReportSettings } from './useWeeklyReportSettings';

/**
 * Headless Hook: Habit Reports Hub Screen
 * Coordinates Weekly Report banner subtitle + settings modal, Overview presets (7d, 30d, 12m),
 * and Custom Report date-range picker navigation.
 */
export function useHabitReportsScreen() {
  const router = useRouter();
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);
  const weeklySettings = useWeeklyReportSettings();

  const [customSheetVisible, setCustomSheetVisible] = useState(false);
  const [customDaysBack, setCustomDaysBack] = useState<number>(14);
  const [customStartDate, setCustomStartDate] = useState<Date>(() => subDays(new Date(), 13));
  const [customEndDate, setCustomEndDate] = useState<Date>(() => new Date());

  const buzz = useCallback(() => {
    if (hapticsEnabled) void Haptics.selectionAsync();
  }, [hapticsEnabled]);

  const weeklySubtitle = useMemo(
    () =>
      formatWeeklySettingsSubtitle(
        weeklySettings.weeklyReportMode,
        weeklySettings.weeklyReportDay,
        weeklySettings.weeklyReportTime
      ),
    [
      weeklySettings.weeklyReportMode,
      weeklySettings.weeklyReportDay,
      weeklySettings.weeklyReportTime,
    ]
  );

  const openWeeklyReport = useCallback(() => {
    buzz();
    router.push('/settings/weekly-report');
  }, [buzz, router]);

  const openPresetReport = useCallback(
    (preset: Exclude<ReportPresetKey, 'custom'>) => {
      buzz();
      router.push({ pathname: '/settings/report-detail', params: { preset } });
    },
    [buzz, router]
  );

  const openCustomSheet = useCallback(() => {
    buzz();
    const today = new Date();
    setCustomDaysBack(14);
    setCustomEndDate(today);
    setCustomStartDate(subDays(today, 13));
    setCustomSheetVisible(true);
  }, [buzz]);

  const closeCustomSheet = useCallback(() => {
    setCustomSheetVisible(false);
  }, []);

  const applyCustomPresetDays = useCallback(
    (days: number) => {
      buzz();
      const end = customEndDate;
      setCustomDaysBack(days);
      setCustomStartDate(subDays(end, Math.max(1, days - 1)));
    },
    [buzz, customEndDate]
  );

  const shiftCustomStart = useCallback(
    (delta: number) => {
      buzz();
      setCustomDaysBack(0);
      setCustomStartDate((prev) => {
        const candidate = addDays(prev, delta);
        return candidate <= customEndDate ? candidate : prev;
      });
    },
    [buzz, customEndDate]
  );

  const shiftCustomEnd = useCallback(
    (delta: number) => {
      buzz();
      setCustomDaysBack(0);
      const today = new Date();
      setCustomEndDate((prev) => {
        const candidate = addDays(prev, delta);
        if (candidate > today || candidate < customStartDate) return prev;
        return candidate;
      });
    },
    [buzz, customStartDate]
  );

  const generateCustomReport = useCallback(() => {
    buzz();
    setCustomSheetVisible(false);
    router.push({
      pathname: '/settings/report-detail',
      params: {
        preset: 'custom',
        start: format(customStartDate, 'yyyy-MM-dd'),
        end: format(customEndDate, 'yyyy-MM-dd'),
      },
    });
  }, [buzz, customStartDate, customEndDate, router]);

  return {
    weeklySubtitle,
    weeklySettings,
    customSheetVisible,
    customDaysBack,
    customStartLabel: format(customStartDate, 'MMM d, yyyy'),
    customEndLabel: format(customEndDate, 'MMM d, yyyy'),
    openWeeklyReport,
    openPresetReport,
    openCustomSheet,
    closeCustomSheet,
    applyCustomPresetDays,
    shiftCustomStart,
    shiftCustomEnd,
    generateCustomReport,
  };
}
