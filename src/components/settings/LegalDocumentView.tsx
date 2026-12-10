import React from 'react';
import { View, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Text } from '../common/ThemedText';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SettingsHeader } from './SettingsHeader';
import { APP_INFO, openSupportEmail } from '../../constants/appConfig';
import { ACCENT_PALETTES, useSettingsStore } from '../../features/settings/stores/settingsStore';
import { LegalDocumentData } from '../../features/settings/constants/legalContent';

interface LegalDocumentViewProps {
  document: LegalDocumentData;
}

/**
 * Shared Clean Typography View for Terms & Conditions and Privacy Policy screens.
 */
export const LegalDocumentView: React.FC<LegalDocumentViewProps> = React.memo(({ document }) => {
  const insets = useSafeAreaInsets();
  const accentColor = useSettingsStore((s) => s.accentColor);
  const accent = ACCENT_PALETTES[accentColor];

  return (
    <View style={styles.container}>
      <SettingsHeader title={document.headerTitle} />

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 20) + 32 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.docTitle}>{document.docTitle}</Text>
        <Text style={styles.lastUpdated}>{document.lastUpdated}</Text>
        <Text style={styles.bodyPara}>{document.intro}</Text>

        {document.sections.map((section) => (
          <View key={section.heading} style={styles.sectionBlock}>
            <Text style={styles.sectionHeading}>{section.heading}</Text>

            {section.paragraphs?.map((para, idx) => (
              <Text key={`${section.heading}_p_${idx}`} style={styles.bodyPara}>
                {para}
              </Text>
            ))}

            {section.bullets?.map((bullet, idx) => (
              <View key={`${section.heading}_b_${idx}`} style={styles.bulletRow}>
                <Text style={styles.bulletDot}>•</Text>
                <Text style={styles.bulletTxt}>{bullet}</Text>
              </View>
            ))}

            {section.showContactEmail && (
              <Pressable
                onPress={() => openSupportEmail(document.headerTitle)}
                hitSlop={8}
                style={({ pressed }) => [styles.emailBtn, pressed && { opacity: 0.7 }]}
              >
                <Text style={[styles.emailLink, { color: accent.primary }]}>
                  {APP_INFO.supportEmail}
                </Text>
              </Pressable>
            )}
          </View>
        ))}
      </ScrollView>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F7FB',
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 20,
  },
  docTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 4,
  },
  lastUpdated: {
    fontSize: 13.5,
    color: '#64748B',
    marginBottom: 18,
  },
  sectionBlock: {
    marginTop: 20,
  },
  sectionHeading: {
    fontSize: 16.5,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 8,
  },
  bodyPara: {
    fontSize: 14.5,
    lineHeight: 22,
    color: '#334155',
    marginBottom: 10,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingLeft: 6,
    marginBottom: 8,
    gap: 10,
  },
  bulletDot: {
    fontSize: 16,
    lineHeight: 22,
    color: '#334155',
    fontWeight: '700',
  },
  bulletTxt: {
    flex: 1,
    fontSize: 14.5,
    lineHeight: 22,
    color: '#334155',
  },
  emailBtn: {
    alignSelf: 'flex-start',
    marginTop: 2,
  },
  emailLink: {
    fontSize: 15,
    fontWeight: '600',
  },
});
