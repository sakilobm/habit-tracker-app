import React from 'react';
import { View, StyleSheet, TouchableOpacity, useWindowDimensions } from 'react-native';
import { Text } from '../common/ThemedText';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Defs, Pattern, Line, Rect, Path } from 'react-native-svg';
import { ACCENT_PALETTES, useSettingsStore } from '../../features/settings/stores/settingsStore';

interface UpgradeProCardProps {
  onUpgradePress?: () => void;
}

/**
 * Upgrade to Premium Banner Section (Pixel-Matched to Routinr Profile Screen)
 * Soft cool-white grid-textured canvas with scattered subtle grid tiles,
 * gold faceted crown with sparkles, 3 frosted highlight boxes, and Go pro > link.
 */
export const UpgradeProCard: React.FC<UpgradeProCardProps> = React.memo(({ onUpgradePress }) => {
  const { width } = useWindowDimensions();
  const accent = ACCENT_PALETTES[useSettingsStore((s) => s.accentColor)];

  return (
    <View style={styles.banner}>
      {/* Subtle 22x22 Grid & Scattered Soft Accent Squares */}
      <Svg width={width} height={340} style={styles.gridBackdrop} pointerEvents="none">
        <Defs>
          <Pattern id="proGrid" width="22" height="22" patternUnits="userSpaceOnUse">
            <Line x1="22" y1="0" x2="22" y2="22" stroke="rgba(148,163,184,0.09)" strokeWidth="1" />
            <Line x1="0" y1="22" x2="22" y2="22" stroke="rgba(148,163,184,0.09)" strokeWidth="1" />
          </Pattern>
        </Defs>
        <Rect x="0" y="0" width={width} height={340} fill="url(#proGrid)" />
        <Rect x={width * 0.30} y={56} width="22" height="22" fill="rgba(148,163,184,0.075)" />
        <Rect x={22} y={286} width="22" height="22" fill="rgba(148,163,184,0.07)" />
      </Svg>

      {/* Gold Faceted Crown + 4-Point Sparkles */}
      <View style={styles.crownWrap}>
        <Svg width="78" height="58" viewBox="0 0 78 58" fill="none">
          {/* Top-right & corner sparkles */}
          <Path d="M59 8L60.4 11.6L64 13L60.4 14.4L59 18L57.6 14.4L54 13L57.6 11.6Z" fill="#FDE047" />
          <Path d="M18 14L19 16.5L21.5 17.5L19 18.5L18 21L17 18.5L14.5 17.5L17 16.5Z" fill="#FEF08A" />
          <Path d="M27 45L28 47.2L30.2 48.2L28 49.2L27 51.4L26 49.2L23.8 48.2L26 47.2Z" fill="#FEF08A" />
          <Path d="M56 41L56.9 43L58.9 43.9L56.9 44.8L56 46.8L55.1 44.8L53.1 43.9L55.1 43Z" fill="#FEF08A" />

          {/* Main Crown Silhouette */}
          <Path
            d="M17 20L27 29L39 11L51 29L61 20L56 41C55.6 42.5 54.4 43.5 52.8 43.5H25.2C23.6 43.5 22.4 42.5 22 41L17 20Z"
            fill="#E59819"
          />
          {/* Left Warm Highlight Facet */}
          <Path
            d="M17 20L27 29L39 11V43.5H25.2C23.6 43.5 22.4 42.5 22 41L17 20Z"
            fill="#F6B828"
          />
          {/* Subtle Center Diamond Jewel Highlight */}
          <Path d="M39 27L42.5 32.5L39 38L35.5 32.5L39 27Z" fill="#D97706" opacity="0.48" />
        </Svg>
      </View>

      <Text style={styles.title}>Upgrade to Premium</Text>
      <Text style={styles.subtitle}>Unlock premium tools to build better habits faster.</Text>

      {/* 3 Frosted Highlight Tiles */}
      <View style={styles.featureRow}>
        <View style={styles.featureBox}>
          <View style={styles.iconCircle}>
            <Ionicons name="infinite-outline" size={18} color="#1E293B" />
          </View>
          <Text style={styles.featureLabel}>Unlimited</Text>
          <Text style={styles.featureSubLabel}>Habits</Text>
        </View>

        <View style={styles.featureBox}>
          <View style={styles.iconCircle}>
            <Ionicons name="trending-up-outline" size={16} color="#1E293B" />
          </View>
          <Text style={styles.featureLabel}>Advanced</Text>
          <Text style={styles.featureSubLabel}>Insights</Text>
        </View>

        <View style={styles.featureBox}>
          <View style={styles.iconCircle}>
            <Ionicons name="sparkles-outline" size={16} color="#1E293B" />
          </View>
          <Text style={styles.featureLabel}>AI</Text>
          <Text style={styles.featureSubLabel}>Generator</Text>
        </View>
      </View>

      {/* Centered Go pro CTA */}
      <TouchableOpacity style={styles.ctaButton} onPress={onUpgradePress} activeOpacity={0.75}>
        <Text style={[styles.ctaText, { color: accent.primary }]}>Go pro</Text>
        <Ionicons name="chevron-forward" size={15} color={accent.primary} />
      </TouchableOpacity>
    </View>
  );
});

const styles = StyleSheet.create({
  banner: {
    backgroundColor: '#FAFBFD',
    paddingTop: 32,
    paddingBottom: 26,
    paddingHorizontal: 18,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#EEF1F7',
    overflow: 'hidden',
    position: 'relative',
  },
  gridBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  crownWrap: {
    marginBottom: 8,
  },
  title: {
    fontSize: 19,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 6,
    letterSpacing: -0.2,
  },
  subtitle: {
    fontSize: 13.5,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 19,
  },
  featureRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginBottom: 22,
  },
  featureBox: {
    flex: 1,
    backgroundColor: '#F0F1F6',
    borderRadius: 14,
    paddingVertical: 15,
    paddingHorizontal: 6,
    alignItems: 'center',
  },
  iconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  featureLabel: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#0F172A',
    textAlign: 'center',
  },
  featureSubLabel: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 1,
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 6,
    paddingHorizontal: 16,
  },
  ctaText: {
    fontSize: 15.5,
    fontWeight: '500',
    color: '#7C83FD',
  },
});
