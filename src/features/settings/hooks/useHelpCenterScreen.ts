import { useCallback, useMemo, useState } from 'react';
import { Linking } from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { APP_INFO } from '../../../constants/appConfig';
import { useSettingsStore } from '../stores/settingsStore';
import {
  HELP_FAQ_ARTICLES,
  HelpCategoryTab,
} from '../constants/supportAndAboutData';

/**
 * Headless Hook: Help Center Screen
 * Drives search filtering, category chips, FAQ accordion toggles, email launch, and bug navigation.
 */
export function useHelpCenterScreen() {
  const router = useRouter();
  const accentColor = useSettingsStore((s) => s.accentColor);
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<HelpCategoryTab>('all');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const buzz = useCallback(() => {
    if (hapticsEnabled) void Haptics.selectionAsync();
  }, [hapticsEnabled]);

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return HELP_FAQ_ARTICLES.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, selectedCategory]);

  const selectCategory = useCallback(
    (cat: HelpCategoryTab) => {
      buzz();
      setSelectedCategory(cat);
    },
    [buzz]
  );

  const toggleArticle = useCallback(
    (id: string) => {
      buzz();
      setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
    },
    [buzz]
  );

  const contactSupportEmail = useCallback(() => {
    buzz();
    const subject = encodeURIComponent(`${APP_INFO.name} Support`);
    void Linking.openURL(`mailto:${APP_INFO.supportEmail}?subject=${subject}`);
  }, [buzz]);

  const openReportProblem = useCallback(() => {
    buzz();
    router.push({ pathname: '/settings/feedback', params: { type: 'bug' } });
  }, [buzz, router]);

  return {
    accentColor,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    selectCategory,
    filteredArticles,
    expandedIds,
    toggleArticle,
    contactSupportEmail,
    openReportProblem,
  };
}
