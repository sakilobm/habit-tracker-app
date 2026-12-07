import { useCallback, useMemo, useState } from 'react';
import * as Haptics from 'expo-haptics';
import { useHabitStore } from '../../habits/stores/habitStore';
import { AppSettingsData, useSettingsStore } from '../stores/settingsStore';
import { ReminderPeriodKey } from '../constants/accountFeatureOptions';

export type RemindersSheetType = null | 'sound' | 'defaultTimes' | 'allHabitReminders';

/**
 * Headless Hook: Reminders & Notifications Screen
 * Manages General alerts, Sound/Time bottom sheets, Daily Check-in period chips, and Social toggles.
 */
export function useRemindersScreen() {
  const habits = useHabitStore((s) => s.habits);
  const accentColor = useSettingsStore((s) => s.accentColor);
  const allowNotifications = useSettingsStore((s) => s.allowNotifications);
  const defaultNotificationSound = useSettingsStore((s) => s.defaultNotificationSound);
  const morningNotificationTime = useSettingsStore((s) => s.morningNotificationTime);
  const afternoonNotificationTime = useSettingsStore((s) => s.afternoonNotificationTime);
  const eveningNotificationTime = useSettingsStore((s) => s.eveningNotificationTime);
  const dailyCheckInEnabled = useSettingsStore((s) => s.dailyCheckInEnabled);
  const dailyCheckInPeriod = useSettingsStore((s) => s.dailyCheckInPeriod);
  const milestoneReachedEnabled = useSettingsStore((s) => s.milestoneReachedEnabled);
  const friendlyActivityEnabled = useSettingsStore((s) => s.friendlyActivityEnabled);
  const commentsReactionsEnabled = useSettingsStore((s) => s.commentsReactionsEnabled);
  const challengesBadgesEnabled = useSettingsStore((s) => s.challengesBadgesEnabled);
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);

  const [activeSheet, setActiveSheet] = useState<RemindersSheetType>(null);

  const state = useMemo(
    () => ({
      accentColor,
      allowNotifications,
      defaultNotificationSound,
      morningNotificationTime,
      afternoonNotificationTime,
      eveningNotificationTime,
      dailyCheckInEnabled,
      dailyCheckInPeriod,
      milestoneReachedEnabled,
      friendlyActivityEnabled,
      commentsReactionsEnabled,
      challengesBadgesEnabled,
    }),
    [
      accentColor,
      allowNotifications,
      defaultNotificationSound,
      morningNotificationTime,
      afternoonNotificationTime,
      eveningNotificationTime,
      dailyCheckInEnabled,
      dailyCheckInPeriod,
      milestoneReachedEnabled,
      friendlyActivityEnabled,
      commentsReactionsEnabled,
      challengesBadgesEnabled,
    ]
  );

  const buzz = useCallback(() => {
    if (hapticsEnabled) void Haptics.selectionAsync();
  }, [hapticsEnabled]);

  const setBoolSetting = useCallback(
    <K extends keyof AppSettingsData>(key: K, val: AppSettingsData[K]) => {
      buzz();
      useSettingsStore.getState().updateSetting(key, val);
    },
    [buzz]
  );

  const selectCheckInPeriod = useCallback(
    (period: ReminderPeriodKey) => {
      buzz();
      useSettingsStore.getState().updateSettingsMany({
        dailyCheckInPeriod: period,
        morningReminderEnabled: period === 'morning',
        eveningReminderEnabled: period === 'evening',
      });
      if (period === 'custom') {
        setActiveSheet('defaultTimes');
      }
    },
    [buzz]
  );

  const selectSound = useCallback(
    (sound: string) => {
      buzz();
      useSettingsStore.getState().updateSetting('defaultNotificationSound', sound);
      setActiveSheet(null);
    },
    [buzz]
  );

  const selectPeriodTime = useCallback(
    (period: 'morning' | 'afternoon' | 'evening', time: string) => {
      buzz();
      const key =
        period === 'morning'
          ? 'morningNotificationTime'
          : period === 'afternoon'
            ? 'afternoonNotificationTime'
            : 'eveningNotificationTime';
      useSettingsStore.getState().updateSetting(key, time);
    },
    [buzz]
  );

  const openSheet = useCallback(
    (sheet: Exclude<RemindersSheetType, null>) => {
      buzz();
      setActiveSheet(sheet);
    },
    [buzz]
  );

  const closeSheet = useCallback(() => {
    setActiveSheet(null);
  }, []);

  return {
    state,
    habits,
    activeSheet,
    openSheet,
    closeSheet,
    setBoolSetting,
    selectCheckInPeriod,
    selectSound,
    selectPeriodTime,
  };
}
