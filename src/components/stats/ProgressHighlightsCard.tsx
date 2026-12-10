import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Text } from '../common/ThemedText';
import { Ionicons } from '@expo/vector-icons';
import { HighlightItem } from '../../features/stats/hooks/useProgressStats';

interface ProgressHighlightsCardProps {
  highlights: HighlightItem[];
  onPressHighlight: (item: HighlightItem) => void;
}

const HIGHLIGHT_META: Record<
  HighlightItem['type'],
  {
    icon: keyof typeof Ionicons.glyphMap;
    bg: string;
    iconColor: string;
    valColor: string;
  }
> = {
  consistent: {
    icon: 'ribbon-outline',
    bg: '#E8F5EC',
    iconColor: '#15803D',
    valColor: '#15803D',
  },
  improved: {
    icon: 'trending-up-outline',
    bg: '#EBF1FD',
    iconColor: '#2563EB',
    valColor: '#2563EB',
  },
  strongest_day: {
    icon: 'calendar-outline',
    bg: '#EEF0FE',
    iconColor: '#7C83FD',
    valColor: '#7C83FD',
  },
  attention: {
    icon: 'alert-circle-outline',
    bg: '#F6EAE2',
    iconColor: '#9A5B25',
    valColor: '#9A5B25',
  },
};

/**
 * Progress Highlights Card
 * Always renders all relevant highlights: Most consistent, Most improved, Strongest day, Needs attention.
 */
export const ProgressHighlightsCard: React.FC<ProgressHighlightsCardProps> = React.memo(({
  highlights,
  onPressHighlight,
}) => {
  if (highlights.length === 0) return null;

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Highlights</Text>

      {highlights.map((item) => {
        const meta = HIGHLIGHT_META[item.type] ?? HIGHLIGHT_META.consistent;
        return (
          <TouchableOpacity
            key={item.id}
            style={styles.row}
            onPress={() => onPressHighlight(item)}
            activeOpacity={0.75}
          >
            <View style={[styles.iconBox, { backgroundColor: meta.bg }]}>
              <Ionicons name={meta.icon} size={20} color={meta.iconColor} />
            </View>

            <View style={styles.textCol}>
              <Text style={styles.label}>{item.label}</Text>
              <Text style={styles.habitTitle} numberOfLines={1}>
                {item.title}
              </Text>
            </View>

            <View style={styles.rightCol}>
              <Text style={[styles.pctText, { color: meta.valColor }]}>{item.valueLabel}</Text>
              <Ionicons name="chevron-forward" size={16} color="#94A3B8" />
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#ECEFF6',
    shadowColor: '#1E293B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 1.5,
  },
  cardTitle: {
    fontSize: 16.5,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textCol: {
    flex: 1,
    marginLeft: 12,
  },
  label: {
    fontSize: 12,
    fontWeight: '500',
    color: '#64748B',
    marginBottom: 1,
  },
  habitTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  rightCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pctText: {
    fontSize: 15,
    fontWeight: '700',
  },
});
