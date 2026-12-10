import React from 'react';
import { View, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Text } from '../../components/common/ThemedText';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  HelpCenterTopSection,
  HelpFaqAccordionRow,
} from '../../components/settings/HelpAboutFeedbackWidgets';
import { useHelpCenterScreen } from '../../features/settings/hooks/useHelpCenterScreen';
import { APP_INFO } from '../../constants/appConfig';
import { ACCENT_PALETTES } from '../../features/settings/stores/settingsStore';

/**
 * Declarative Help Center View Shell (< 150 lines)
 */
export default function HelpCenterScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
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
  } = useHelpCenterScreen();

  const accent = ACCENT_PALETTES[accentColor];

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <View style={[styles.topBackRow, { paddingTop: Math.max(insets.top, 20) + 6 }]}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={12}
          style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.6 }]}
        >
          <Ionicons name="chevron-back" size={23} color="#0F172A" />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 20) + 28 },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <HelpCenterTopSection
          searchQuery={searchQuery}
          selectedCategory={selectedCategory}
          articleCount={filteredArticles.length}
          accentColor={accentColor}
          onChangeSearch={setSearchQuery}
          onSelectCategory={selectCategory}
          onContactSupport={contactSupportEmail}
          onReportProblem={openReportProblem}
        />

        {filteredArticles.map((article) => (
          <HelpFaqAccordionRow
            key={article.id}
            article={article}
            expanded={Boolean(expandedIds[article.id])}
            accentColor={accentColor}
            onToggle={() => toggleArticle(article.id)}
          />
        ))}

        <View style={styles.footerWrap}>
          <Text style={styles.footerLabel}>Still need help? Email us at</Text>
          <Pressable
            onPress={contactSupportEmail}
            style={({ pressed }) => [styles.emailLinkRow, pressed && { opacity: 0.7 }]}
          >
            <Text style={[styles.emailLinkTxt, { color: accent.primary }]}>
              {APP_INFO.supportEmail}
            </Text>
            <Ionicons name="open-outline" size={15} color={accent.primary} />
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F7FB' },
  topBackRow: { paddingHorizontal: 14, paddingBottom: 4 },
  backBtn: { width: 34, height: 34, justifyContent: 'center', alignItems: 'center' },
  scrollContent: { paddingHorizontal: 16, paddingTop: 4 },
  footerWrap: { alignItems: 'center', marginTop: 22, gap: 6 },
  footerLabel: { fontSize: 14, color: '#64748B' },
  emailLinkRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  emailLinkTxt: { fontSize: 15, fontWeight: '600' },
});
