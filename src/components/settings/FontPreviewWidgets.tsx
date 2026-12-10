import React from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '../common/ThemedText';
import { CardPatternBackdrop } from '../home/CardPatternBackdrop';
import { ACCENT_PALETTES, AccentColorKey } from '../../features/settings/stores/settingsStore';
import { AppFontId, FONT_FAMILIES, FONT_OPTIONS_LIST } from '../../theme/typography';

export const LiveTypographyPreviewCard: React.FC<{
  selectedFont: AppFontId;
  accentColor: AccentColorKey;
}> = React.memo(({ selectedFont, accentColor }) => {
  const accent = ACCENT_PALETTES[accentColor];
  const family = FONT_FAMILIES[selectedFont] ?? FONT_FAMILIES.plus_jakarta;

  return (
    <View style={styles.previewWrapper}>
      <Text variant="label" style={styles.sectionLabel}>
        LIVE PREVIEW
      </Text>
      <View style={styles.previewCard}>
        <CardPatternBackdrop />

        <View style={styles.previewHeader}>
          <View style={[styles.previewBadge, { backgroundColor: accent.tint }]}>
            <Text variant="caption" weight="700" fontOverride={selectedFont} style={{ color: accent.primary }}>
              {family.label}
            </Text>
          </View>
          <Text variant="caption" fontOverride={selectedFont} style={styles.weightLabel}>
            400 · 500 · 600 · 700 · 800
          </Text>
        </View>

        <Text variant="h1" fontOverride={selectedFont} style={styles.previewDisplay}>
          78% Consistency
        </Text>
        <Text variant="bodyMedium" fontOverride={selectedFont} style={styles.previewBody}>
          {family.sampleLine}
        </Text>

        <View style={styles.miniHabitCard}>
          <View style={[styles.miniIcon, { backgroundColor: accent.primary }]}>
            <Ionicons name="checkmark" size={16} color="#FFFFFF" />
          </View>
          <View style={{ flex: 1 }}>
            <Text variant="subtitle" fontOverride={selectedFont} style={styles.miniTitle}>
              Morning Hydration
            </Text>
            <Text variant="caption" fontOverride={selectedFont} style={styles.miniMeta}>
              12d streak · Everyday · 6:30 AM
            </Text>
          </View>
          <View style={[styles.miniPill, { backgroundColor: accent.tint }]}>
            <Text variant="caption" weight="700" fontOverride={selectedFont} style={{ color: accent.primary }}>
              Done
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
});

export const FontFamilySelectorList: React.FC<{
  selectedFont: AppFontId;
  accentColor: AccentColorKey;
  onSelectFont: (fontId: AppFontId) => void;
}> = React.memo(({ selectedFont, accentColor, onSelectFont }) => {
  const accent = ACCENT_PALETTES[accentColor];

  return (
    <View style={styles.listWrapper}>
      <Text variant="label" style={styles.sectionLabel}>
        FONT FAMILY
      </Text>
      <View style={styles.cardsList}>
        {FONT_OPTIONS_LIST.map((item) => {
          const active = selectedFont === item.id;
          return (
            <Pressable
              key={item.id}
              onPress={() => onSelectFont(item.id)}
              style={({ pressed }) => [
                styles.fontCard,
                active && {
                  borderColor: accent.primary,
                  borderWidth: 1.6,
                  backgroundColor: '#FFFFFF',
                },
                pressed && { opacity: 0.9, transform: [{ scale: 0.99 }] },
              ]}
            >
              <View style={styles.fontTopRow}>
                <View style={[styles.sampleTile, { backgroundColor: active ? accent.tint : '#F3F4F8' }]}>
                  <Text
                    fontOverride={item.id}
                    weight="700"
                    style={[styles.sampleGlyph, { color: active ? accent.primary : '#0F172A' }]}
                  >
                    Aa
                  </Text>
                </View>

                <View style={styles.fontInfoCol}>
                  <View style={styles.titleRow}>
                    <Text fontOverride={item.id} weight="700" style={styles.fontName}>
                      {item.label}
                    </Text>
                    {item.badge && (
                      <View style={[styles.badgePill, { backgroundColor: active ? accent.tint : '#EFF1F6' }]}>
                        <Text
                          fontOverride={item.id}
                          weight="600"
                          style={[styles.badgeTxt, active && { color: accent.primary }]}
                        >
                          {item.badge}
                        </Text>
                      </View>
                    )}
                  </View>
                  <Text fontOverride={item.id} style={styles.fontTagline} numberOfLines={1}>
                    {item.tagline}
                  </Text>
                </View>

                <View
                  style={[
                    styles.checkCircle,
                    active && { backgroundColor: accent.primary, borderColor: accent.primary },
                  ]}
                >
                  {active && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
                </View>
              </View>

              <View style={styles.weightPreviewStrip}>
                <Text fontOverride={item.id} weight="400" style={styles.weightSampleTxt}>
                  Regular
                </Text>
                <Text fontOverride={item.id} weight="500" style={styles.weightSampleTxt}>
                  Medium
                </Text>
                <Text fontOverride={item.id} weight="600" style={styles.weightSampleTxt}>
                  SemiBold
                </Text>
                <Text fontOverride={item.id} weight="700" style={styles.weightSampleTxt}>
                  Bold
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  previewWrapper: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  listWrapper: {
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  sectionLabel: {
    color: '#64748B',
    marginBottom: 10,
    paddingHorizontal: 4,
  },
  previewCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#ECEFF6',
    borderBottomWidth: 2,
    borderBottomColor: '#E3E8F5',
    padding: 16,
    overflow: 'hidden',
  },
  previewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  previewBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  weightLabel: {
    color: '#64748B',
  },
  previewDisplay: {
    color: '#0F172A',
    marginBottom: 4,
  },
  previewBody: {
    color: '#475569',
    marginBottom: 14,
  },
  miniHabitCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    backgroundColor: '#F6F7FB',
    borderRadius: 16,
    padding: 12,
  },
  miniIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
  },
  miniTitle: {
    color: '#0F172A',
  },
  miniMeta: {
    color: '#64748B',
    marginTop: 1,
  },
  miniPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  cardsList: {
    gap: 12,
  },
  fontCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ECEFF6',
    borderBottomWidth: 2,
    borderBottomColor: '#E3E8F5',
    padding: 14,
    overflow: 'hidden',
  },
  fontTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sampleTile: {
    width: 46,
    height: 46,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sampleGlyph: {
    fontSize: 19,
  },
  fontInfoCol: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  fontName: {
    fontSize: 16,
    color: '#0F172A',
  },
  badgePill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 9,
  },
  badgeTxt: {
    fontSize: 11,
    color: '#475569',
  },
  fontTagline: {
    fontSize: 12.5,
    color: '#64748B',
    marginTop: 2,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.4,
    borderColor: '#CBD5E1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  weightPreviewStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F4F9',
  },
  weightSampleTxt: {
    fontSize: 12.5,
    color: '#334155',
  },
});
