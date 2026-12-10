import React from 'react';
import {
  View,
  StyleSheet,
  Pressable,
  Modal,
  ScrollView,
  Linking,
} from 'react-native';
import { Text, TextInput } from '../common/ThemedText';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { APP_INFO } from '../../constants/appConfig';
import { ACCENT_PALETTES, AccentColorKey } from '../../features/settings/stores/settingsStore';
import {
  FEEDBACK_TYPES,
  FeedbackTypeKey,
  HELP_FAQ_CATEGORIES,
  HelpCategoryTab,
  HelpFaqArticle,
  OPEN_SOURCE_LICENSES,
} from '../../features/settings/constants/supportAndAboutData';
import { AboutSheetType } from '../../features/settings/hooks/useAboutScreen';
import { CardPatternBackdrop } from '../home/CardPatternBackdrop';

/* ============================================================================
 * HELP CENTER WIDGETS
 * ============================================================================ */

export const HelpCenterTopSection: React.FC<{
  searchQuery: string;
  selectedCategory: HelpCategoryTab;
  articleCount: number;
  accentColor: AccentColorKey;
  onChangeSearch: (v: string) => void;
  onSelectCategory: (c: HelpCategoryTab) => void;
  onContactSupport: () => void;
  onReportProblem: () => void;
}> = React.memo(({
  searchQuery,
  selectedCategory,
  articleCount,
  accentColor,
  onChangeSearch,
  onSelectCategory,
  onContactSupport,
  onReportProblem,
}) => {
  const accent = ACCENT_PALETTES[accentColor];

  return (
    <View>
      <View style={styles.heroCenter}>
        <View style={[styles.heroSquircle, { backgroundColor: accent.tint }]}>
          <Ionicons name="help-circle-outline" size={26} color={accent.primary} />
        </View>
        <Text style={styles.heroTitle}>Help Center</Text>
        <Text style={styles.heroSub}>
          {`Find answers, learn how ${APP_INFO.name} works, or reach out to our team.`}
        </Text>
      </View>

      <View style={styles.searchBox}>
        <Ionicons name="search-outline" size={19} color="#64748B" />
        <TextInput
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={onChangeSearch}
          placeholder="Search for help"
          placeholderTextColor="#94A3B8"
        />
        {searchQuery.length > 0 && (
          <Pressable onPress={() => onChangeSearch('')} hitSlop={10}>
            <Ionicons name="close-circle" size={18} color="#94A3B8" />
          </Pressable>
        )}
      </View>

      <View style={styles.quickCardsRow}>
        <Pressable
          onPress={onContactSupport}
          style={({ pressed }) => [styles.quickHelpCard, pressed && { opacity: 0.85 }]}
        >
          <CardPatternBackdrop />
          <View style={[styles.smallSquircle, { backgroundColor: accent.tint }]}>
            <Ionicons name="mail-outline" size={18} color={accent.primary} />
          </View>
          <Text style={styles.quickHelpTitle}>Contact support</Text>
          <Text style={styles.quickHelpSub}>Email our team</Text>
        </Pressable>

        <Pressable
          onPress={onReportProblem}
          style={({ pressed }) => [styles.quickHelpCard, pressed && { opacity: 0.85 }]}
        >
          <CardPatternBackdrop />
          <View style={[styles.smallSquircle, { backgroundColor: accent.tint }]}>
            <Ionicons name="warning-outline" size={18} color={accent.primary} />
          </View>
          <Text style={styles.quickHelpTitle}>Report a problem</Text>
          <Text style={styles.quickHelpSub}>Tell us what broke</Text>
        </Pressable>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsScroll}
      >
        {HELP_FAQ_CATEGORIES.map((cat) => {
          const active = selectedCategory === cat.key;
          return (
            <Pressable
              key={cat.key}
              onPress={() => onSelectCategory(cat.key)}
              style={[
                styles.filterChip,
                active && { backgroundColor: accent.tint, borderColor: accent.soft },
              ]}
            >
              <Text style={[styles.filterChipTxt, active && { color: accent.primary }]}>
                {cat.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.faqHeaderRow}>
        <Text style={styles.faqHeaderTitle}>Frequently asked questions</Text>
        <Text style={styles.faqCountTxt}>{`${articleCount} articles`}</Text>
      </View>
    </View>
  );
});

export const HelpFaqAccordionRow: React.FC<{
  article: HelpFaqArticle;
  expanded: boolean;
  accentColor: AccentColorKey;
  onToggle: () => void;
}> = React.memo(({ article, expanded, accentColor, onToggle }) => {
  const accent = ACCENT_PALETTES[accentColor];

  return (
    <Pressable
      onPress={onToggle}
      style={({ pressed }) => [styles.faqCard, pressed && { opacity: 0.9 }]}
    >
      <CardPatternBackdrop />
      <View style={styles.faqRowTop}>
        <View style={[styles.faqSquircle, { backgroundColor: accent.tint }]}>
          <Ionicons name={article.icon} size={18} color={accent.primary} />
        </View>
        <Text style={styles.faqQuestion}>{article.question}</Text>
        <Ionicons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={18}
          color="#64748B"
        />
      </View>
      {expanded && <Text style={styles.faqAnswer}>{article.answer}</Text>}
    </Pressable>
  );
});

/* ============================================================================
 * ABOUT WIDGETS
 * ============================================================================ */

const AppBrandMark: React.FC<{ primary: string }> = ({ primary }) => (
  <Svg width={66} height={66} viewBox="0 0 66 66">
    <Rect x={0} y={0} width={66} height={66} rx={18} fill={primary} />
    <Circle cx={33} cy={34} r={19} stroke="#FFFFFF" strokeWidth={4.2} fill="none" />
    <Path
      d="M25 34.5l5.2 5.2L42 27.5"
      stroke="#FFFFFF"
      strokeWidth={4.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </Svg>
);

const AboutFeatureGraphic: React.FC<{ kind: 'track' | 'discover' | 'remind' | 'insights'; primary: string }> = ({
  kind,
  primary,
}) => {
  if (kind === 'track') {
    return (
      <Svg width={52} height={52} viewBox="0 0 52 52">
        <Rect x={10} y={8} width={28} height={36} rx={5} fill="#FFFFFF" stroke="#1E293B" strokeWidth={2} />
        <Rect x={18} y={5} width={12} height={6} rx={3} fill={primary} stroke="#1E293B" strokeWidth={1.8} />
        <Rect x={15} y={16} width={6} height={6} rx={1.5} fill="#2DD4BF" />
        <Rect x={24} y={18} width={9} height={2.5} rx={1.2} fill="#1E293B" />
        <Rect x={15} y={26} width={6} height={6} rx={1.5} fill="#2DD4BF" />
        <Rect x={24} y={28} width={9} height={2.5} rx={1.2} fill="#1E293B" />
        <Path d="M34 38l8-11 4 3-8 11z" fill={primary} stroke="#1E293B" strokeWidth={1.6} />
      </Svg>
    );
  }
  if (kind === 'discover') {
    return (
      <Svg width={56} height={52} viewBox="0 0 56 52">
        <Rect x={6} y={16} width={44} height={26} rx={4} fill={primary} />
        <Rect x={9} y={14} width={18} height={26} rx={3} fill="#FFFFFF" stroke="#1E293B" strokeWidth={1.8} />
        <Rect x={29} y={14} width={18} height={26} rx={3} fill="#FFFFFF" stroke="#1E293B" strokeWidth={1.8} />
        <Circle cx={15} cy={22} r={2} fill="#2DD4BF" />
        <Circle cx={15} cy={29} r={2} fill="#2DD4BF" />
        <Circle cx={39} cy={17} r={9} fill="#E0F2FE" stroke="#1E293B" strokeWidth={1.8} />
        <Path d="M36 20l4-6 2 2-4 6z" fill="#2DD4BF" />
      </Svg>
    );
  }
  if (kind === 'remind') {
    return (
      <Svg width={52} height={52} viewBox="0 0 52 52">
        <Path
          d="M25 10c-7 0-12 5.5-12 13v7l-3 4h30l-3-4v-7c0-7.5-5-13-12-13z"
          fill="#FFFFFF"
          stroke="#1E293B"
          strokeWidth={2}
        />
        <Circle cx={25} cy={38} r={3.5} fill={primary} />
        <Circle cx={36} cy={29} r={8} fill="#2DD4BF" stroke="#1E293B" strokeWidth={1.8} />
        <Path d="M36 25v4.5l3 2" stroke="#1E293B" strokeWidth={1.8} strokeLinecap="round" />
      </Svg>
    );
  }
  return (
    <Svg width={56} height={52} viewBox="0 0 56 52">
      <Rect x={10} y={32} width={8} height={11} rx={2} fill="#FFFFFF" stroke="#1E293B" strokeWidth={1.8} />
      <Rect x={21} y={24} width={8} height={19} rx={2} fill={primary} stroke="#1E293B" strokeWidth={1.8} />
      <Rect x={32} y={17} width={8} height={26} rx={2} fill="#2DD4BF" stroke="#1E293B" strokeWidth={1.8} />
      <Path d="M12 24l14-7 13-8" stroke={primary} strokeWidth={2.4} strokeLinecap="round" fill="none" />
      <Circle cx={39} cy={37} r={7} fill="#FFFFFF" stroke="#1E293B" strokeWidth={1.8} />
    </Svg>
  );
};

export const AboutFeatureGridAndConnect: React.FC<{
  accentColor: AccentColorKey;
  onRate: () => void;
  onShare: () => void;
  onFeedback: () => void;
  onLicenses: () => void;
  onOpenLinkSheet: (sheet: AboutSheetType) => void;
}> = React.memo(({
  accentColor,
  onRate,
  onShare,
  onFeedback,
  onLicenses,
  onOpenLinkSheet,
}) => {
  const accent = ACCENT_PALETTES[accentColor];

  const features: { kind: 'track' | 'discover' | 'remind' | 'insights'; title: string; sub: string }[] = [
    { kind: 'track', title: 'Habit tracking', sub: 'Check-ins, counts and timers.' },
    { kind: 'discover', title: 'Discover routines', sub: 'Ready-made routines to try.' },
    { kind: 'remind', title: 'Habit reminders', sub: 'Reminders on your schedule.' },
    { kind: 'insights', title: 'Progress insights', sub: 'Streaks, activity and reports.' },
  ];

  const connectRows: {
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    subtitle?: string;
    onPress: () => void;
  }[] = [
    { icon: 'star-outline', title: `Rate ${APP_INFO.name}`, onPress: onRate },
    { icon: 'share-outline', title: 'Share with friends', onPress: onShare },
    { icon: 'mail-outline', title: 'Send feedback', onPress: onFeedback },
    { icon: 'code-slash-outline', title: 'Open source licenses', onPress: onLicenses },
  ];

  return (
    <View>
      <View style={styles.aboutHero}>
        <AppBrandMark primary={accent.primary} />
        <Text style={styles.aboutBrand}>{APP_INFO.name}</Text>
        <Text style={styles.aboutTagline}>{APP_INFO.tagline}</Text>
        <View style={styles.versionPill}>
          <Text style={styles.versionTxt}>{`Version ${APP_INFO.version}`}</Text>
        </View>
      </View>

      <View style={styles.aboutGrid}>
        {features.map((item) => (
          <View key={item.title} style={styles.aboutFeatureCard}>
            <CardPatternBackdrop />
            <View style={styles.aboutIlluWrap}>
              <AboutFeatureGraphic kind={item.kind} primary={accent.primary} />
            </View>
            <Text style={styles.aboutFeatTitle}>{item.title}</Text>
            <Text style={styles.aboutFeatSub}>{item.sub}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.connectHeading}>Connect</Text>
      <View style={styles.connectCard}>
        <CardPatternBackdrop />
        {connectRows.map((row, idx) => (
          <Pressable
            key={row.title}
            onPress={row.onPress}
            style={({ pressed }) => [
              styles.connectRow,
              idx === connectRows.length - 1 &&
                APP_INFO.socialLinks.length === 0 && { borderBottomWidth: 0 },
              pressed && { opacity: 0.72 },
            ]}
          >
            <View style={styles.faqSquircle}>
              <Ionicons name={row.icon} size={18} color="#334155" />
            </View>
            <Text style={styles.connectTitle}>{row.title}</Text>
            <Ionicons name="chevron-forward" size={17} color="#94A3B8" />
          </Pressable>
        ))}

        {APP_INFO.socialLinks.map((social, idx) => (
          <Pressable
            key={social.id}
            onPress={() => void Linking.openURL(social.url)}
            style={({ pressed }) => [
              styles.connectRow,
              idx === APP_INFO.socialLinks.length - 1 && { borderBottomWidth: 0 },
              pressed && { opacity: 0.72 },
            ]}
          >
            <View style={styles.faqSquircle}>
              <Ionicons name={social.icon} size={18} color="#334155" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.socialTitle}>{social.label}</Text>
              <Text style={styles.socialHandleTxt}>{social.handle}</Text>
            </View>
            <Ionicons name="open-outline" size={16} color="#94A3B8" />
          </Pressable>
        ))}
      </View>

      <View style={styles.legalLinksRow}>
        <Pressable onPress={() => void Linking.openURL(APP_INFO.websiteUrl)}>
          <Text style={styles.legalLinkTxt}>Website ↗</Text>
        </Pressable>
        <Pressable onPress={() => onOpenLinkSheet('privacy')}>
          <Text style={styles.legalLinkTxt}>Privacy Policy ↗</Text>
        </Pressable>
        <Pressable onPress={() => onOpenLinkSheet('terms')}>
          <Text style={styles.legalLinkTxt}>Terms ↗</Text>
        </Pressable>
      </View>
    </View>
  );
});

export const AboutInfoModal: React.FC<{
  activeSheet: AboutSheetType;
  accentColor: AccentColorKey;
  onClose: () => void;
}> = React.memo(({ activeSheet, accentColor, onClose }) => {
  const accent = ACCENT_PALETTES[accentColor];
  if (!activeSheet) return null;

  const titles: Record<Exclude<AboutSheetType, null>, string> = {
    rate: `Rate ${APP_INFO.name}`,
    licenses: 'Open source licenses',
    website: `${APP_INFO.name} Website`,
    privacy: 'Privacy Policy',
    terms: 'Terms & Conditions',
  };

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalRoot}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.sheetTitle}>{titles[activeSheet]}</Text>

          {activeSheet === 'licenses' ? (
            <View style={styles.licenseList}>
              {OPEN_SOURCE_LICENSES.map((lib) => (
                <View key={lib.name} style={styles.licenseRow}>
                  <Text style={styles.licenseName}>{lib.name}</Text>
                  <Text style={styles.licenseMeta}>{`${lib.version} · ${lib.license}`}</Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.sheetBody}>
              {activeSheet === 'rate'
                ? `Enjoying ${APP_INFO.name}? Your rating helps others discover mindful daily habit building.`
                : activeSheet === 'website'
                  ? `Visit ${APP_INFO.websiteLabel} or contact ${APP_INFO.supportEmail} for guides and release notes.`
                  : activeSheet === 'privacy'
                    ? 'Your habits, notes, and reflections are stored securely on your device and never sold to third parties.'
                    : `${APP_INFO.name} is provided to help track personal habits consistently. Always keep regular backups via Import & Export.`}
            </Text>
          )}

          <Pressable
            onPress={onClose}
            style={[styles.primaryBtn, { backgroundColor: accent.primary }]}
          >
            <Text style={styles.primaryBtnTxt}>Done</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
});

/* ============================================================================
 * FEEDBACK ("Share your thoughts") WIDGETS
 * ============================================================================ */

export const FeedbackFormSection: React.FC<{
  feedbackType: FeedbackTypeKey;
  subject: string;
  details: string;
  attachmentLabel: string | null;
  canSubmit: boolean;
  submitted: boolean;
  accentColor: AccentColorKey;
  onSelectType: (t: FeedbackTypeKey) => void;
  onChangeSubject: (v: string) => void;
  onChangeDetails: (v: string) => void;
  onToggleAttachment: () => void;
  onSubmit: () => void;
}> = React.memo(({
  feedbackType,
  subject,
  details,
  attachmentLabel,
  canSubmit,
  submitted,
  accentColor,
  onSelectType,
  onChangeSubject,
  onChangeDetails,
  onToggleAttachment,
  onSubmit,
}) => {
  const accent = ACCENT_PALETTES[accentColor];

  return (
    <View>
      <View style={styles.heroCenter}>
        <View style={[styles.heroSquircle, { backgroundColor: accent.tint }]}>
          <Ionicons name="chatbox-ellipses-outline" size={24} color={accent.primary} />
        </View>
        <Text style={styles.heroTitle}>Share your thoughts</Text>
        <Text style={styles.heroSub}>
          {`Your feedback helps us build a better ${APP_INFO.name} for everyone.`}
        </Text>
      </View>

      <Text style={styles.sectionLabel}>Type</Text>
      <View style={styles.typeGrid}>
        {FEEDBACK_TYPES.map((item) => {
          const active = feedbackType === item.key;
          return (
            <Pressable
              key={item.key}
              onPress={() => onSelectType(item.key)}
              style={({ pressed }) => [
                styles.typeCard,
                active && { backgroundColor: accent.tint, borderColor: accent.soft },
                pressed && { opacity: 0.86 },
              ]}
            >
              <CardPatternBackdrop />
              <View
                style={[
                  styles.typeIconBox,
                  { backgroundColor: active ? accent.primary : '#EFF1F8' },
                ]}
              >
                <Ionicons
                  name={item.icon}
                  size={18}
                  color={active ? '#FFFFFF' : accent.primary}
                />
              </View>
              <Text style={styles.typeTitle}>{item.title}</Text>
              <Text style={styles.typeSub}>{item.subtitle}</Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.sectionLabel}>Tell us more</Text>
      <View style={styles.tellMoreCard}>
        <CardPatternBackdrop />
        <Text style={styles.inputLabel}>Subject</Text>
        <TextInput
          style={styles.subjectInput}
          value={subject}
          onChangeText={onChangeSubject}
          placeholder="Brief summary of your feedback"
          placeholderTextColor="#94A3B8"
        />

        <Text style={[styles.inputLabel, { marginTop: 14 }]}>Details</Text>
        <TextInput
          style={styles.detailsInput}
          value={details}
          onChangeText={onChangeDetails}
          placeholder="Share as much details as you'd like..."
          placeholderTextColor="#94A3B8"
          multiline
          textAlignVertical="top"
        />
      </View>

      <Text style={styles.sectionLabel}>Attachment (optional)</Text>
      <Pressable
        onPress={onToggleAttachment}
        style={({ pressed }) => [styles.attachBtn, pressed && { opacity: 0.82 }]}
      >
        <Ionicons name="image-outline" size={19} color="#334155" />
        <Text style={styles.attachTxt}>
          {attachmentLabel ?? 'Add screenshot or image'}
        </Text>
      </Pressable>

      {submitted && (
        <View style={styles.submittedBanner}>
          <Ionicons name="checkmark-circle" size={18} color="#15803D" />
          <Text style={styles.submittedTxt}>Thank you! Your feedback has been prepared.</Text>
        </View>
      )}

      <Pressable
        disabled={!canSubmit}
        onPress={onSubmit}
        style={({ pressed }) => [
          styles.submitBtn,
          { backgroundColor: canSubmit ? accent.primary : '#D5D8DE' },
          pressed && canSubmit && { opacity: 0.9 },
        ]}
      >
        <Text style={[styles.submitBtnTxt, !canSubmit && { color: '#64748B' }]}>Submit</Text>
      </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  heroCenter: {
    alignItems: 'center',
    paddingHorizontal: 18,
    marginBottom: 20,
  },
  heroSquircle: {
    width: 56,
    height: 56,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  heroTitle: {
    fontSize: 21,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 6,
  },
  heroSub: {
    fontSize: 13.5,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 19,
  },
  searchBox: {
    height: 48,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EAECF2',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#0F172A',
    paddingVertical: 0,
  },
  quickCardsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  quickHelpCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#ECEFF6',
    borderBottomWidth: 2,
    borderBottomColor: '#E3E8F5',
    padding: 14,
    overflow: 'hidden',
  },
  smallSquircle: {
    width: 38,
    height: 38,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  quickHelpTitle: {
    fontSize: 14.5,
    fontWeight: '600',
    color: '#0F172A',
  },
  quickHelpSub: {
    fontSize: 12.5,
    color: '#64748B',
    marginTop: 2,
  },
  chipsScroll: {
    gap: 8,
    paddingBottom: 16,
  },
  filterChip: {
    height: 36,
    paddingHorizontal: 15,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EAECF2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterChipTxt: {
    fontSize: 13.5,
    fontWeight: '500',
    color: '#475569',
  },
  faqHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  faqHeaderTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
  },
  faqCountTxt: {
    fontSize: 13,
    color: '#64748B',
  },
  faqCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#ECEFF6',
    padding: 14,
    marginBottom: 10,
    overflow: 'hidden',
  },
  faqRowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  faqSquircle: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: '#F3F4F8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  faqQuestion: {
    flex: 1,
    fontSize: 14.5,
    fontWeight: '600',
    color: '#0F172A',
    lineHeight: 20,
  },
  faqAnswer: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F4F9',
    fontSize: 13.5,
    lineHeight: 20,
    color: '#475569',
  },
  aboutHero: {
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 22,
  },
  aboutBrand: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 12,
  },
  aboutTagline: {
    fontSize: 13.5,
    color: '#64748B',
    marginTop: 3,
  },
  versionPill: {
    marginTop: 10,
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 14,
    backgroundColor: '#EFF1F6',
  },
  versionTxt: {
    fontSize: 12.5,
    fontWeight: '500',
    color: '#475569',
  },
  aboutGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  aboutFeatureCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ECEFF6',
    borderBottomWidth: 2,
    borderBottomColor: '#E3E8F5',
    padding: 15,
    overflow: 'hidden',
  },
  aboutIlluWrap: {
    alignItems: 'center',
    marginVertical: 10,
  },
  aboutFeatTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 4,
  },
  aboutFeatSub: {
    fontSize: 12.5,
    color: '#64748B',
    lineHeight: 17,
  },
  connectHeading: {
    fontSize: 17.5,
    fontWeight: '600',
    color: '#0F172A',
    marginTop: 22,
    marginBottom: 10,
  },
  connectCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ECEFF6',
    borderBottomWidth: 2,
    borderBottomColor: '#E3E8F5',
    paddingHorizontal: 14,
    overflow: 'hidden',
  },
  connectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F5FA',
  },
  connectTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    color: '#0F172A',
  },
  socialTitle: {
    fontSize: 15,
    fontWeight: '500',
    color: '#0F172A',
  },
  socialHandleTxt: {
    fontSize: 12.5,
    color: '#64748B',
    marginTop: 1,
  },
  legalLinksRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 22,
    marginTop: 22,
  },
  legalLinkTxt: {
    fontSize: 13.5,
    color: '#475569',
    fontWeight: '500',
  },
  modalRoot: { flex: 1, justifyContent: 'flex-end' },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.42)',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 20,
    paddingBottom: 24,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginBottom: 14,
  },
  sheetTitle: { fontSize: 17, fontWeight: '700', color: '#0F172A', marginBottom: 10 },
  sheetBody: { fontSize: 14, lineHeight: 20, color: '#475569', marginBottom: 18 },
  licenseList: { marginBottom: 14 },
  licenseRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F4F9',
  },
  licenseName: { fontSize: 14, fontWeight: '600', color: '#0F172A' },
  licenseMeta: { fontSize: 13, color: '#64748B' },
  primaryBtn: {
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryBtnTxt: { fontSize: 15.5, fontWeight: '600', color: '#FFFFFF' },
  sectionLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
    marginTop: 10,
    marginBottom: 10,
  },
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 14,
  },
  typeCard: {
    width: '48.2%',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1.2,
    borderColor: '#ECEFF6',
    padding: 14,
    overflow: 'hidden',
  },
  typeIconBox: {
    width: 36,
    height: 36,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  typeTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
  },
  typeSub: {
    fontSize: 12.5,
    color: '#64748B',
    marginTop: 2,
  },
  tellMoreCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ECEFF6',
    padding: 16,
    marginBottom: 14,
    overflow: 'hidden',
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 8,
  },
  subjectInput: {
    height: 46,
    borderRadius: 14,
    backgroundColor: '#F3F4F8',
    paddingHorizontal: 14,
    fontSize: 14.5,
    color: '#0F172A',
  },
  detailsInput: {
    minHeight: 88,
    borderRadius: 14,
    backgroundColor: '#F3F4F8',
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 12,
    fontSize: 14.5,
    color: '#0F172A',
  },
  attachBtn: {
    height: 52,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#ECEFF6',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    gap: 10,
    marginBottom: 18,
  },
  attachTxt: {
    fontSize: 14.5,
    fontWeight: '500',
    color: '#0F172A',
  },
  submittedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#ECFDF5',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
  },
  submittedTxt: {
    fontSize: 13.5,
    fontWeight: '500',
    color: '#15803D',
  },
  submitBtn: {
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitBtnTxt: {
    fontSize: 15.5,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
