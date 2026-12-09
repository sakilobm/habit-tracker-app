import { useCallback, useState } from 'react';
import * as Haptics from 'expo-haptics';
import { useSettingsStore } from '../stores/settingsStore';

/**
 * Headless Hook: Account Privacy Screen
 * Manages Share Usage Analytics, Send Crash Reports toggles, and account deletion confirmation modal.
 */
export function useAccountPrivacyScreen() {
  const accentColor = useSettingsStore((s) => s.accentColor);
  const shareUsageAnalytics = useSettingsStore((s) => s.shareUsageAnalytics);
  const sendCrashReports = useSettingsStore((s) => s.sendCrashReports);
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);

  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [deletionRequested, setDeletionRequested] = useState(false);

  const buzz = useCallback(() => {
    if (hapticsEnabled) void Haptics.selectionAsync();
  }, [hapticsEnabled]);

  const toggleUsageAnalytics = useCallback(
    (next: boolean) => {
      buzz();
      useSettingsStore.getState().updateSetting('shareUsageAnalytics', next);
    },
    [buzz]
  );

  const toggleCrashReports = useCallback(
    (next: boolean) => {
      buzz();
      useSettingsStore.getState().updateSetting('sendCrashReports', next);
    },
    [buzz]
  );

  const openDeleteModal = useCallback(() => {
    buzz();
    setDeleteModalVisible(true);
  }, [buzz]);

  const closeDeleteModal = useCallback(() => {
    setDeleteModalVisible(false);
  }, []);

  const confirmDeleteRequest = useCallback(() => {
    if (hapticsEnabled) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    setDeleteModalVisible(false);
    setDeletionRequested(true);
  }, [hapticsEnabled]);

  return {
    accentColor,
    shareUsageAnalytics,
    sendCrashReports,
    deleteModalVisible,
    deletionRequested,
    toggleUsageAnalytics,
    toggleCrashReports,
    openDeleteModal,
    closeDeleteModal,
    confirmDeleteRequest,
  };
}
