import { useCallback, useState } from 'react';
import * as Haptics from 'expo-haptics';
import {
  useSettingsStore,
  WeeklyReportDay,
  WeeklyReportMode,
} from '../../settings/stores/settingsStore';

export const WEEKLY_REPORT_DAYS: WeeklyReportDay[] = [
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
  'Sun',
];

export const WEEKLY_REPORT_TIME_CHOICES = [
  '8:00 AM',
  '12:00 PM',
  '5:00 PM',
  '6:00 PM',
  '8:00 PM',
  '9:00 PM',
] as const;

/**
 * Shared Headless Hook: Weekly Report Settings Modal
 * Reused identically by BOTH the outer Habit Reports card gear icon and inner Weekly Report header gear icon.
 */
export function useWeeklyReportSettings() {
  const accentColor = useSettingsStore((s) => s.accentColor);
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);
  const weeklyReportMode = useSettingsStore((s) => s.weeklyReportMode);
  const weeklyReportDay = useSettingsStore((s) => s.weeklyReportDay);
  const weeklyReportTime = useSettingsStore((s) => s.weeklyReportTime);

  const [visible, setVisible] = useState(false);
  const [draftMode, setDraftMode] = useState<WeeklyReportMode>(weeklyReportMode);
  const [draftDay, setDraftDay] = useState<WeeklyReportDay>(weeklyReportDay);
  const [draftTime, setDraftTime] = useState<string>(weeklyReportTime);
  const [showTimeChoices, setShowTimeChoices] = useState(false);

  const buzz = useCallback(() => {
    if (hapticsEnabled) void Haptics.selectionAsync();
  }, [hapticsEnabled]);

  const openModal = useCallback(() => {
    buzz();
    const s = useSettingsStore.getState();
    setDraftMode(s.weeklyReportMode);
    setDraftDay(s.weeklyReportDay);
    setDraftTime(s.weeklyReportTime);
    setShowTimeChoices(false);
    setVisible(true);
  }, [buzz]);

  const closeModal = useCallback(() => {
    setVisible(false);
    setShowTimeChoices(false);
  }, []);

  const selectMode = useCallback(
    (mode: WeeklyReportMode) => {
      buzz();
      setDraftMode(mode);
    },
    [buzz]
  );

  const selectDay = useCallback(
    (day: WeeklyReportDay) => {
      buzz();
      setDraftDay(day);
    },
    [buzz]
  );

  const toggleTimePicker = useCallback(() => {
    buzz();
    setShowTimeChoices((prev) => !prev);
  }, [buzz]);

  const selectTime = useCallback(
    (time: string) => {
      buzz();
      setDraftTime(time);
      setShowTimeChoices(false);
    },
    [buzz]
  );

  const saveAndClose = useCallback(() => {
    if (hapticsEnabled) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    useSettingsStore.getState().updateSettingsMany({
      weeklyReportMode: draftMode,
      weeklyReportDay: draftDay,
      weeklyReportTime: draftTime,
    });
    setVisible(false);
    setShowTimeChoices(false);
  }, [draftMode, draftDay, draftTime, hapticsEnabled]);

  return {
    accentColor,
    visible,
    weeklyReportMode,
    weeklyReportDay,
    weeklyReportTime,
    draftMode,
    draftDay,
    draftTime,
    showTimeChoices,
    openModal,
    closeModal,
    selectMode,
    selectDay,
    toggleTimePicker,
    selectTime,
    saveAndClose,
  };
}
