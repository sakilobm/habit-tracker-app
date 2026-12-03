import { useState, useCallback, useMemo } from 'react';
import { Share } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useHabitStore } from '../../habits/stores/habitStore';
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
 * Encapsulates user profile state, settings toggles, habit management summaries,
 * data export payload generation, navigation shortcuts, and device haptics.
 */
export function useProfileSettings() {
  const router = useRouter();
  const { habits } = useHabitStore();

  const [settings, setSettings] = useState<ProfileSettingsState>({
    name: 'Sakil obm',
    email: 'b.sakilobm@gmail.com',
    cloudSyncEnabled: true,
    lastSyncedLabel: 'Synced with cloud 7 days ago',
    hapticsEnabled: true,
    weekStartsOnMonday: true,
    morningReminderEnabled: true,
    eveningReminderEnabled: false,
    appLockEnabled: false,
    language: 'English (US)',
  });

  const [activeSheet, setActiveSheet] = useState<ProfileSheetType>(null);

  const openSheet = useCallback((sheet: ProfileSheetType) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setActiveSheet(sheet);
  }, []);

  const closeSheet = useCallback(() => {
    setActiveSheet(null);
  }, []);

  const handleOpenReports = useCallback(() => {
    void Haptics.selectionAsync();
    router.push('/stats');
  }, [router]);

  const handleToggleCloudSync = useCallback((nextVal: boolean) => {
    void Haptics.selectionAsync();
    setSettings((prev) => ({
      ...prev,
      cloudSyncEnabled: nextVal,
      lastSyncedLabel: nextVal ? 'Synced with cloud just now' : 'Cloud sync paused',
    }));
  }, []);

  const handleUpdateSetting = useCallback(
    <K extends keyof ProfileSettingsState>(key: K, value: ProfileSettingsState[K]) => {
      void Haptics.selectionAsync();
      setSettings((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const handleSaveProfile = useCallback((name: string, email: string) => {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setSettings((prev) => ({
      ...prev,
      name: name.trim() || prev.name,
      email: email.trim() || prev.email,
    }));
    setActiveSheet(null);
  }, []);

  const handleShareExport = useCallback(async () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const allHabits = habitRepository.getAllHabits();
    const payload = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        user: { name: settings.name, email: settings.email },
        habitsCount: allHabits.length,
        habits: allHabits,
      },
      null,
      2
    );
    try {
      await Share.share({
        title: 'Routinr Habit Tracker Backup',
        message: payload,
      });
    } catch {
      // Share cancelled
    }
  }, [settings.name, settings.email]);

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
    handleOpenReports,
    handleToggleCloudSync,
    handleUpdateSetting,
    handleSaveProfile,
    handleShareExport,
  };
}
