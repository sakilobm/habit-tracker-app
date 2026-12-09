import { useCallback, useState } from 'react';
import { Share } from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useSettingsStore } from '../stores/settingsStore';

export type AboutSheetType = null | 'rate' | 'licenses' | 'website' | 'privacy' | 'terms';

/**
 * Headless Hook: About Screen
 * Handles Share with friends, Send feedback navigation, Rate prompt, Licenses, and legal sheets.
 */
export function useAboutScreen() {
  const router = useRouter();
  const accentColor = useSettingsStore((s) => s.accentColor);
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);

  const [activeSheet, setActiveSheet] = useState<AboutSheetType>(null);

  const buzz = useCallback(() => {
    if (hapticsEnabled) void Haptics.selectionAsync();
  }, [hapticsEnabled]);

  const shareWithFriends = useCallback(async () => {
    buzz();
    try {
      await Share.share({
        title: 'Routinr — Small habits. Big change.',
        message: 'Check out Routinr to build daily habits, streaks, and weekly progress insights!',
      });
    } catch {
      // Share cancelled
    }
  }, [buzz]);

  const openSendFeedback = useCallback(() => {
    buzz();
    router.push('/settings/feedback');
  }, [buzz, router]);

  const openInfoSheet = useCallback(
    (sheet: AboutSheetType) => {
      buzz();
      setActiveSheet(sheet);
    },
    [buzz]
  );

  const closeInfoSheet = useCallback(() => {
    setActiveSheet(null);
  }, []);

  return {
    accentColor,
    activeSheet,
    shareWithFriends,
    openSendFeedback,
    openInfoSheet,
    closeInfoSheet,
  };
}
