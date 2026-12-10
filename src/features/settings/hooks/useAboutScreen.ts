import { useCallback, useState } from 'react';
import { Share } from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { APP_INFO } from '../../../constants/appConfig';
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
        title: `${APP_INFO.name} — ${APP_INFO.tagline}`,
        message: `Check out ${APP_INFO.name} to build daily habits, streaks, and weekly progress insights!`,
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
      if (sheet === 'privacy') {
        router.push('/settings/privacy-policy');
        return;
      }
      if (sheet === 'terms') {
        router.push('/settings/terms');
        return;
      }
      setActiveSheet(sheet);
    },
    [buzz, router]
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
