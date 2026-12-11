import { useState, useCallback, useMemo, useEffect } from 'react';
import { Share } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { APP_INFO, openSupportEmail } from '../../../constants/appConfig';
import { useHabitStore } from '../../habits/stores/habitStore';
import { useSettingsStore } from '../../settings/stores/settingsStore';
import { habitRepository } from '../../../services/db/habitRepository';

export type ProfileSheetType =
  | null
  | 'edit_profile'
  | 'upgrade_pro'
  | 'preferences'
  | 'language'
  | 'reminders'
  | 'categories'
  | 'challenges'
  | 'habit_order'
  | 'archived'
  | 'connected_apps'
  | 'export_data'
  | 'app_lock'
  | 'change_password'
  | 'account_privacy'
  | 'help_faq'
  | 'contact_support'
  | 'send_feedback'
  | 'rate_app'
  | 'about'
  | 'terms'
  | 'privacy_policy'
  | 'sign_out';

export interface ProfileSettingsState {
  name: string;
  email: string;
  cloudSyncEnabled: boolean;
  lastSyncedLabel: string;
  hapticsEnabled: boolean;
  weekStartsOnMonday: boolean;
  morningReminderEnabled: boolean;
  eveningReminderEnabled: boolean;
  appLockEnabled: boolean;
  language: string;
}

/**
 * Headless Hook: Profile & Settings Management
 * Uses fine-grained Zustand selectors so unrelated preference changes never trigger
 * background re-renders while navigating Settings pages.
 */
export function useProfileSettings() {
  const router = useRouter();
  const habits = useHabitStore((s) => s.habits);

  const fullName = useSettingsStore((s) => s.fullName);
  const email = useSettingsStore((s) => s.email);
  const cloudSyncEnabled = useSettingsStore((s) => s.cloudSyncEnabled);
  const lastSyncedLabel = useSettingsStore((s) => s.lastSyncedLabel);
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);
  const firstDayOfWeek = useSettingsStore((s) => s.firstDayOfWeek);
  const morningReminderEnabled = useSettingsStore((s) => s.morningReminderEnabled);
  const eveningReminderEnabled = useSettingsStore((s) => s.eveningReminderEnabled);
  const appLockEnabled = useSettingsStore((s) => s.appLockEnabled);
  const language = useSettingsStore((s) => s.language);
  const hydrateSettings = useSettingsStore((s) => s.hydrateSettings);

  const [activeSheet, setActiveSheet] = useState<ProfileSheetType>(null);

  useEffect(() => {
    if (!useSettingsStore.getState().isHydrated) {
      void hydrateSettings();
    }
  }, [hydrateSettings]);

  const settings = useMemo<ProfileSettingsState>(
    () => ({
      name: fullName,
      email,
      cloudSyncEnabled,
      lastSyncedLabel,
      hapticsEnabled,
      weekStartsOnMonday: firstDayOfWeek === 'monday',
      morningReminderEnabled,
      eveningReminderEnabled,
      appLockEnabled,
      language,
    }),
    [
      fullName,
      email,
      cloudSyncEnabled,
      lastSyncedLabel,
      hapticsEnabled,
      firstDayOfWeek,
      morningReminderEnabled,
      eveningReminderEnabled,
      appLockEnabled,
      language,
    ]
  );

  const openSheet = useCallback(
    (sheet: ProfileSheetType) => {
      if (hapticsEnabled) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setActiveSheet(sheet);
    },
    [hapticsEnabled]
  );

  const closeSheet = useCallback(() => {
    setActiveSheet(null);
  }, []);

  const handleOpenEditProfile = useCallback(() => {
    router.push('/settings/edit-profile');
    if (hapticsEnabled) void Haptics.selectionAsync();
  }, [hapticsEnabled, router]);

  const handleOpenPreferences = useCallback(() => {
    router.push('/settings/preferences');
    if (hapticsEnabled) void Haptics.selectionAsync();
  }, [hapticsEnabled, router]);

  const handleOpenLanguage = useCallback(() => {
    router.push('/settings/language');
    if (hapticsEnabled) void Haptics.selectionAsync();
  }, [hapticsEnabled, router]);

  const handleOpenReminders = useCallback(() => {
    router.push('/settings/reminders');
    if (hapticsEnabled) void Haptics.selectionAsync();
  }, [hapticsEnabled, router]);

  const handleOpenCategories = useCallback(() => {
    router.push('/settings/categories');
    if (hapticsEnabled) void Haptics.selectionAsync();
  }, [hapticsEnabled, router]);

  const handleOpenChallenges = useCallback(() => {
    router.push('/settings/challenges');
    if (hapticsEnabled) void Haptics.selectionAsync();
  }, [hapticsEnabled, router]);

  const handleOpenHabitOrder = useCallback(() => {
    router.push('/settings/habit-order');
    if (hapticsEnabled) void Haptics.selectionAsync();
  }, [hapticsEnabled, router]);

  const handleOpenArchived = useCallback(() => {
    router.push('/settings/archived-habits');
    if (hapticsEnabled) void Haptics.selectionAsync();
  }, [hapticsEnabled, router]);

  const handleOpenReports = useCallback(() => {
    router.push('/settings/habit-reports');
    if (hapticsEnabled) void Haptics.selectionAsync();
  }, [hapticsEnabled, router]);

  const openSettingsRoute = useCallback(
    (path: string) => {
      router.push(path as any);
      if (hapticsEnabled) void Haptics.selectionAsync();
    },
    [hapticsEnabled, router]
  );

  const handleContactSupport = useCallback(() => {
    if (hapticsEnabled) void Haptics.selectionAsync();
    openSupportEmail('Support');
  }, [hapticsEnabled]);

  const handleToggleCloudSync = useCallback(
    (nextVal: boolean) => {
      if (hapticsEnabled) void Haptics.selectionAsync();
      const { updateSetting } = useSettingsStore.getState();
      updateSetting('cloudSyncEnabled', nextVal);
      updateSetting(
        'lastSyncedLabel',
        nextVal ? 'Synced with cloud just now' : 'Cloud sync paused'
      );
    },
    [hapticsEnabled]
  );

  const handleUpdateSetting = useCallback(
    <K extends keyof ProfileSettingsState>(key: K, value: ProfileSettingsState[K]) => {
      if (hapticsEnabled) void Haptics.selectionAsync();
      const { updateSetting } = useSettingsStore.getState();
      if (key === 'weekStartsOnMonday') {
        updateSetting('firstDayOfWeek', value ? 'monday' : 'sunday');
      } else if (key === 'name') {
        updateSetting('fullName', String(value));
      } else {
        updateSetting(key as any, value as any);
      }
    },
    [hapticsEnabled]
  );

  const handleSaveProfile = useCallback(
    (name: string) => {
      if (hapticsEnabled) {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      const { updateSetting, fullName: currentName } = useSettingsStore.getState();
      updateSetting('fullName', name.trim() || currentName);
      setActiveSheet(null);
    },
    [hapticsEnabled]
  );

  const handleShareExport = useCallback(async () => {
    if (hapticsEnabled) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const { fullName: userName, email: userEmail } = useSettingsStore.getState();
    const allHabits = habitRepository.getAllHabits();
    const payload = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        user: { name: userName, email: userEmail },
        habitsCount: allHabits.length,
        habits: allHabits,
      },
      null,
      2
    );
    try {
      await Share.share({
        title: `${APP_INFO.name} Backup`,
        message: payload,
      });
    } catch {
      // Share cancelled
    }
  }, [hapticsEnabled]);

  const categoryBreakdown = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const h of habits) {
      const key = h.category || 'general';
      counts[key] = (counts[key] || 0) + 1;
    }
    return Object.entries(counts).map(([category, count]) => ({ category, count }));
  }, [habits]);

  return {
    settings,
    habits,
    categoryBreakdown,
    activeSheet,
    openSheet,
    closeSheet,
    handleOpenEditProfile,
    handleOpenPreferences,
    handleOpenLanguage,
    handleOpenReminders,
    handleOpenCategories,
    handleOpenChallenges,
    handleOpenHabitOrder,
    handleOpenArchived,
    handleOpenReports,
    openSettingsRoute,
    handleContactSupport,
    handleToggleCloudSync,
    handleUpdateSetting,
    handleSaveProfile,
    handleShareExport,
  };
}
