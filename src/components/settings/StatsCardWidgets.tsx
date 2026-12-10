import React from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { Text } from '../common/ThemedText';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';
import {
  ACCENT_PALETTES,
  AccentColorKey,
  AccentDefinition,
  StatsCardCorners,
  StatsCardWidth,
} from '../../features/settings/stores/settingsStore';
import {
  STATS_CARD_CORNERS_OPTIONS,
  STATS_CARD_WIDTH_OPTIONS,
  StatsCardStyleMeta,
} from '../../features/settings/constants/preferenceOptions';
import { SAMPLE_STATS_VISUAL, StatsCardVisual } from '../home/StatsCardRenderers';

/** Shared ultra-light miniature lavender morphing header strip rendered atop each preview */
const MiniHeaderPreview: React.FC<{ accent: AccentDefinition; compactDots?: boolean }> = React.memo(({
  accent,
  compactDots = false,
}) => (
  <View style={styles.miniHeaderWrap}>
    <Svg width="100%" height={36} viewBox="0 0 300 44" preserveAspectRatio="none" style={StyleSheet.absoluteFill}>
      <Path
        d="M 0 0 L 300 0 L 300 22 Q 290 22 280 22 L 222 22 C 202 22 198 6 184 6 L 116 6 C 102 6 98 22 78 22 L 0 22 Z"
        fill={accent.primary}
      />
    </Svg>
    <View style={[styles.miniSwitcherPill, compactDots && { transform: [{ scale: 0.72 }] }]}>
      <View style={[styles.miniSwitchActive, { backgroundColor: accent.primary }]}>
        <Ionicons name="reorder-two-outline" size={11} color="#FFFFFF" />
      </View>
      <View style={[styles.miniSwitchIdle, { backgroundColor: accent.soft }]}>
        <Ionicons name="grid-outline" size={10} color="#334155" />
      </View>
      <View style={[styles.miniSwitchIdle, { backgroundColor: accent.soft }]}>
        <Ionicons name="apps-outline" size={10} color="#334155" />
      </View>
    </View>
  </View>
));

/** Collapsible Section Header (Style [Dots] ^, Width [Full width] ^, Corners [Wrapped] ^) */
export const StatsAccordionHeader: React.FC<{
  title: string;
  subtitle: string;
  pillText: string;
  expanded: boolean;
  onToggle: () => void;
}> = React.memo(({ title, subtitle, pillText, expanded, onToggle }) => (
  <Pressable
    onPress={onToggle}
    style={({ pressed }) => [styles.accordionHeader, pressed && { opacity: 0.7 }]}
  >
    <View style={{ flex: 1 }}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Text style={styles.sectionSubtitle}>{subtitle}</Text>
    </View>
    <View style={styles.headerRight}>
      <View style={styles.headerPill}>
        <Text style={styles.headerPillTxt}>{pillText}</Text>
      </View>
      <Ionicons
        name={expanded ? 'chevron-up' : 'chevron-down'}
        size={18}
        color="#475569"
      />
    </View>
  </Pressable>
));

const StatsCardPreviewBody: React.FC<{
  styleId: StatsCardStyleMeta['id'];
  accentColor: AccentColorKey;
}> = React.memo(({ styleId, accentColor }) => {
  const accent = ACCENT_PALETTES[accentColor];
  return (
    <View style={styles.previewStage}>
      <MiniHeaderPreview accent={accent} />
      <View style={styles.previewBody}>
        <StatsCardVisual
          styleId={styleId}
          data={SAMPLE_STATS_VISUAL}
          accent={accent}
          compact
        />
      </View>
    </View>
  );
});

/** Single Stats Style Preview Card in the 16-option single-select list */
export const StatsStyleOptionCard: React.FC<{
  meta: StatsCardStyleMeta;
  isSelected: boolean;
  accentColor: AccentColorKey;
  onSelect: (id: StatsCardStyleMeta['id']) => void;
}> = React.memo(({ meta, isSelected, accentColor, onSelect }) => {
  const accent = ACCENT_PALETTES[accentColor];

  return (
    <Pressable
      onPress={() => onSelect(meta.id)}
      style={({ pressed }) => [
        styles.styleCardOuter,
        isSelected && { borderColor: accent.primary, borderWidth: 1.6 },
        pressed && { opacity: 0.88 },
      ]}
    >
      <StatsCardPreviewBody styleId={meta.id} accentColor={accentColor} />

      <View
        style={[
          styles.footerStrip,
          isSelected && { backgroundColor: accent.tint },
        ]}
      >
        <View style={{ flex: 1, paddingRight: 10 }}>
          <Text style={styles.cardName}>{meta.title}</Text>
          <Text style={styles.cardDesc} numberOfLines={2}>
            {meta.subtitle}
          </Text>
        </View>
        <View
          style={[
            styles.checkCircle,
            isSelected && { backgroundColor: accent.primary, borderColor: accent.primary },
          ]}
        >
          {isSelected && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
        </View>
      </View>
    </Pressable>
  );
});

/** Width 2-Card Selector ("Full width" edge-to-edge vs "Inset") */
export const StatsWidthSelector: React.FC<{
  selectedWidth: StatsCardWidth;
  accentColor: AccentColorKey;
  onSelect: (width: StatsCardWidth) => void;
}> = React.memo(({ selectedWidth, accentColor, onSelect }) => {
  const accent = ACCENT_PALETTES[accentColor];

  return (
    <View style={styles.compactGrid}>
      {STATS_CARD_WIDTH_OPTIONS.map((opt) => {
        const active = selectedWidth === opt.id;
        return (
          <Pressable
            key={opt.id}
            onPress={() => onSelect(opt.id)}
            style={({ pressed }) => [
              styles.compactCard,
              active && { borderColor: accent.primary, borderWidth: 1.5 },
              pressed && { opacity: 0.84 },
            ]}
          >
            <View style={[styles.compactStage, opt.id === 'inset' && { paddingHorizontal: 8 }]}>
              <MiniHeaderPreview accent={accent} compactDots />
              <View style={[styles.miniDotsHint, opt.id === 'inset' && { borderRadius: 10, borderWidth: 1, borderColor: '#E5E8F0' }]}>
                <Svg width={94} height={42} viewBox="0 0 110 50">
                  <Path d="M 10 46 A 45 42 0 0 1 100 46" stroke={accent.primary} strokeWidth={4} strokeDasharray="3 4" fill="none" />
                  <Path d="M 18 46 A 37 35 0 0 1 92 46" stroke="#15803D" strokeWidth={4} strokeDasharray="3 4" fill="none" />
                  <Path d="M 26 46 A 29 27 0 0 1 84 46" stroke="#D97706" strokeWidth={4} strokeDasharray="3 4" fill="none" />
                </Svg>
              </View>
            </View>
            <View style={[styles.compactFooter, active && { backgroundColor: accent.tint }]}>
              <Text style={styles.compactTitle}>{opt.title}</Text>
              <Text style={styles.compactSub}>{opt.subtitle}</Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
});

/** Corners 3-Card Selector ("Wrapped" vs "Rounded" vs "Flat") */
export const StatsCornersSelector: React.FC<{
  selectedCorners: StatsCardCorners;
  accentColor: AccentColorKey;
  onSelect: (corners: StatsCardCorners) => void;
}> = React.memo(({ selectedCorners, accentColor, onSelect }) => {
  const accent = ACCENT_PALETTES[accentColor];

  return (
    <View style={styles.compactGrid}>
      {STATS_CARD_CORNERS_OPTIONS.map((opt) => {
        const active = selectedCorners === opt.id;
        return (
          <Pressable
            key={opt.id}
            onPress={() => onSelect(opt.id)}
            style={({ pressed }) => [
              styles.compactCard,
              active && { borderColor: accent.primary, borderWidth: 1.5 },
              pressed && { opacity: 0.84 },
            ]}
          >
            <View style={styles.compactStage}>
              <MiniHeaderPreview accent={accent} compactDots />
              <View
                style={[
                  styles.miniCornerBox,
                  opt.id === 'rounded' && { borderRadius: 10 },
                  opt.id === 'flat' && { borderRadius: 0 },
                  opt.id === 'wrapped' && { borderBottomLeftRadius: 12, borderBottomRightRadius: 12 },
                ]}
              >
                <Svg width={68} height={32} viewBox="0 0 110 50">
                  <Path d="M 12 46 A 42 40 0 0 1 98 46" stroke={accent.primary} strokeWidth={4} strokeDasharray="3 4" fill="none" />
                  <Path d="M 20 46 A 34 32 0 0 1 90 46" stroke="#15803D" strokeWidth={4} strokeDasharray="3 4" fill="none" />
                  <Path d="M 28 46 A 26 24 0 0 1 82 46" stroke="#D97706" strokeWidth={4} strokeDasharray="3 4" fill="none" />
                </Svg>
              </View>
            </View>
            <View style={[styles.compactFooter, active && { backgroundColor: accent.tint }]}>
              <Text style={styles.compactTitle}>{opt.title}</Text>
              <Text style={styles.compactSub}>{opt.subtitle}</Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
});

const styles = StyleSheet.create({
  accordionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 12,
  },
  sectionTitle: { fontSize: 16.5, fontWeight: '700', color: '#0F172A' },
  sectionSubtitle: { fontSize: 13, color: '#64748B', marginTop: 1 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerPill: {
    backgroundColor: '#E9ECF5',
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 14,
  },
  headerPillTxt: { fontSize: 12.5, fontWeight: '600', color: '#334155' },
  styleCardOuter: {
    marginHorizontal: 16,
    marginBottom: 14,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E9F3',
    overflow: 'hidden',
    shadowColor: '#1E293B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1.5,
  },
  previewStage: {
    backgroundColor: '#FFFFFF',
  },
  miniHeaderWrap: {
    height: 34,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  miniSwitcherPill: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 11,
    padding: 2.5,
    gap: 3,
    marginTop: 6,
    borderWidth: 1,
    borderColor: '#ECEFF6',
  },
  miniSwitchActive: {
    width: 22,
    height: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  miniSwitchIdle: {
    width: 22,
    height: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewBody: {
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 14,
  },
  footerStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F4F9',
    backgroundColor: '#FFFFFF',
  },
  cardName: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  cardDesc: { fontSize: 12.5, color: '#64748B', marginTop: 1 },
  checkCircle: {
    width: 23,
    height: 23,
    borderRadius: 11.5,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  compactGrid: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  compactCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E9F3',
    overflow: 'hidden',
  },
  compactStage: {
    backgroundColor: '#FFFFFF',
    paddingBottom: 6,
  },
  miniDotsHint: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 4,
    paddingBottom: 4,
    backgroundColor: '#FFFFFF',
  },
  miniCornerBox: {
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 6,
    paddingVertical: 4,
    backgroundColor: '#F8F9FC',
  },
  compactFooter: {
    paddingHorizontal: 11,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F4F9',
  },
  compactTitle: { fontSize: 13.5, fontWeight: '700', color: '#0F172A' },
  compactSub: { fontSize: 11.5, color: '#64748B', marginTop: 1 },
});
