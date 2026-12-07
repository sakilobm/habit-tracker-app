import { useCallback, useMemo, useState } from 'react';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useSettingsStore } from '../stores/settingsStore';
import { LANGUAGE_OPTIONS, LanguageOption } from '../constants/accountFeatureOptions';

/**
 * Headless Hook: Language Picker Screen
 * Manages live search filtering, draft language selection, haptics, and Done commit.
 */
export function useLanguageScreen() {
  const router = useRouter();
  const savedLanguage = useSettingsStore((s) => s.language);
  const accentColor = useSettingsStore((s) => s.accentColor);
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState(savedLanguage);

  const buzz = useCallback(() => {
    if (hapticsEnabled) void Haptics.selectionAsync();
  }, [hapticsEnabled]);

  const filteredLanguages = useMemo<LanguageOption[]>(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return LANGUAGE_OPTIONS;
    return LANGUAGE_OPTIONS.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        opt.nativeLabel.toLowerCase().includes(q) ||
        opt.code.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const selectLanguage = useCallback(
    (storedValue: string) => {
      if (storedValue !== selectedLanguage) {
        buzz();
        setSelectedLanguage(storedValue);
      }
    },
    [buzz, selectedLanguage]
  );

  const handleDone = useCallback(() => {
    if (hapticsEnabled) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    useSettingsStore.getState().updateSetting('language', selectedLanguage);
    router.back();
  }, [hapticsEnabled, selectedLanguage, router]);

  return {
    accentColor,
    searchQuery,
    setSearchQuery,
    selectedLanguage,
    filteredLanguages,
    selectLanguage,
    handleDone,
  };
}
