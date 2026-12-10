import React from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { Text, TextInput } from '../common/ThemedText';
import { Ionicons } from '@expo/vector-icons';
import { ACCENT_PALETTES, AccentColorKey } from '../../features/settings/stores/settingsStore';
import {
  WeeklyDayBar,
  WeeklyHabitAttentionItem,
} from '../../features/reports/utils/reportAnalytics';
import { CardPatternBackdrop } from '../home/CardPatternBackdrop';

export const WeeklyNavigatorBar: React.FC<{
  label: string;
  canGoNext: boolean;
  onPrev: () => void;
  onNext: () => void;
}> = React.memo(({ label, canGoNext, onPrev, onNext }) => (
  <View style={styles.navRow}>
    <Pressable onPress={onPrev} hitSlop={12} style={({ pressed }) => [styles.navBtn, pressed && { opacity: 0.6 }]}>
      <Ionicons name="chevron-back" size={18} color="#0F172A" />
    </Pressable>
    <Text style={styles.navLabel}>{label}</Text>
    <Pressable
      disabled={!canGoNext}
      onPress={onNext}
      hitSlop={12}
      style={({ pressed }) => [
        styles.navBtn,
        !canGoNext && { opacity: 0.3 },
        pressed && { opacity: 0.6 },
      ]}
    >
      <Ionicons name="chevron-forward" size={18} color="#0F172A" />
    </Pressable>
  </View>
));

export const WeeklySummaryBarCard: React.FC<{
  headline: string;
  pct: number;
  deltaPts: number;
  dayBars: WeeklyDayBar[];
  accentColor: AccentColorKey;
}> = React.memo(({ headline, pct, deltaPts, dayBars, accentColor }) => {
  const accent = ACCENT_PALETTES[accentColor];
  const deltaText =
    deltaPts === 0
      ? '0 pts vs last week'
      : deltaPts > 0
        ? `+${deltaPts} pts vs last week`
        : `${deltaPts} pts vs last week`;
  const deltaColor = deltaPts > 0 ? '#16A34A' : deltaPts < 0 ? '#B91C1C' : '#64748B';

  return (
    <View style={styles.card}>
      <CardPatternBackdrop />
      <Text style={styles.headline}>{headline}</Text>
      <View style={styles.pctRow}>
        <Text style={[styles.bigPct, { color: accent.primary }]}>{pct}%</Text>
        <Text style={[styles.deltaTxt, { color: deltaColor }]}>{deltaText}</Text>
      </View>

      <View style={styles.barsRow}>
        {dayBars.map((bar) => (
          <View key={bar.dateStr} style={styles.barCol}>
            <View style={styles.barTrack}>
              {bar.ratio > 0 && (
                <View
                  style={[
                    styles.barFill,
                    {
                      height: `${Math.max(12, Math.round(bar.ratio * 100))}%`,
                      backgroundColor: accent.primary,
                    },
                  ]}
                />
              )}
            </View>
            <Text style={styles.barLetter}>{bar.letter}</Text>
          </View>
        ))}
      </View>
    </View>
  );
});

export const WeeklyStatPairRow: React.FC<{
  doneCount: number;
  dueCount: number;
  perfectDays: number;
}> = React.memo(({ doneCount, dueCount, perfectDays }) => (
  <View style={styles.pairRow}>
    <View style={[styles.card, styles.halfCard]}>
      <CardPatternBackdrop />
      <Ionicons name="checkmark-circle-outline" size={20} color="#15803D" />
      <Text style={styles.statValue}>{`${doneCount} of ${dueCount}`}</Text>
      <Text style={styles.statLabel}>Check-ins done</Text>
    </View>

    <View style={[styles.card, styles.halfCard]}>
      <CardPatternBackdrop />
      <Ionicons name="flame-outline" size={20} color="#B45309" />
      <Text style={styles.statValue}>{`${perfectDays}`}</Text>
      <Text style={styles.statLabel}>Perfect days</Text>
    </View>
  </View>
));

export const NeedsAttentionCard: React.FC<{
  items: WeeklyHabitAttentionItem[];
  accentColor: AccentColorKey;
}> = React.memo(({ items, accentColor }) => {
  const accent = ACCENT_PALETTES[accentColor];

  return (
    <View style={styles.card}>
      <CardPatternBackdrop />
      <View style={styles.cardHeaderRow}>
        <Ionicons name="alert-circle-outline" size={19} color="#92400E" />
        <Text style={styles.sectionTitle}>Needs attention</Text>
      </View>

      {items.length === 0 ? (
        <Text style={styles.allGoodTxt}>All habits stayed on track this week!</Text>
      ) : (
        <View style={styles.attList}>
          {items.map((item) => (
            <View key={item.id} style={styles.attRow}>
              <View style={styles.attTextRow}>
                <Text style={styles.attName} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={styles.attCount}>{`${item.doneDays} of ${item.dueDays} days`}</Text>
              </View>
              <View style={styles.progressTrack}>
                {item.ratio > 0 && (
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${Math.round(item.ratio * 100)}%`,
                        backgroundColor: accent.primary,
                      },
                    ]}
                  />
                )}
              </View>
            </View>
          ))}
        </View>
      )}
    </View>
  );
});

export const TryNextWeekBanner: React.FC<{
  message: string;
  accentColor: AccentColorKey;
}> = React.memo(({ message, accentColor }) => {
  const accent = ACCENT_PALETTES[accentColor];

  return (
    <View style={[styles.tipBanner, { backgroundColor: accent.tint }]}>
      <View style={styles.cardHeaderRow}>
        <Ionicons name="bulb-outline" size={18} color={accent.primary} />
        <Text style={styles.sectionTitle}>Try this next week</Text>
      </View>
      <Text style={styles.tipBody}>{message}</Text>
    </View>
  );
});

export const WeeklyReflectionCard: React.FC<{
  value: string;
  onChangeText: (text: string) => void;
}> = React.memo(({ value, onChangeText }) => (
  <View style={styles.card}>
    <CardPatternBackdrop />
    <Text style={styles.sectionTitle}>Reflection</Text>
    <Text style={styles.reflSub}>One line about your week. It stays on this device.</Text>
    <TextInput
      style={styles.reflInput}
      value={value}
      onChangeText={onChangeText}
      placeholder="What went well? What got in the way?"
      placeholderTextColor="#94A3B8"
      multiline
      textAlignVertical="top"
    />
  </View>
));

const styles = StyleSheet.create({
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  navBtn: {
    width: 34,
    height: 34,
    justifyContent: 'center',
    alignItems: 'center',
  },
  navLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ECEFF6',
    borderBottomWidth: 2,
    borderBottomColor: '#E3E8F5',
    padding: 16,
    overflow: 'hidden',
  },
  headline: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
  },
  pctRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 10,
    marginTop: 6,
    marginBottom: 18,
  },
  bigPct: {
    fontSize: 36,
    fontWeight: '700',
    letterSpacing: -0.8,
  },
  deltaTxt: {
    fontSize: 13.5,
    fontWeight: '500',
  },
  barsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: 6,
  },
  barCol: {
    alignItems: 'center',
    gap: 8,
  },
  barTrack: {
    width: 14,
    height: 68,
    borderRadius: 7,
    backgroundColor: '#E5E7EB',
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: 7,
  },
  barLetter: {
    fontSize: 12.5,
    fontWeight: '500',
    color: '#64748B',
  },
  pairRow: {
    flexDirection: 'row',
    gap: 12,
  },
  halfCard: {
    flex: 1,
    paddingVertical: 15,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
  },
  attList: {
    gap: 14,
  },
  attRow: {
    gap: 7,
  },
  attTextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  attName: {
    flex: 1,
    fontSize: 14.5,
    fontWeight: '500',
    color: '#0F172A',
  },
  attCount: {
    fontSize: 13,
    color: '#64748B',
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E5E7EB',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  allGoodTxt: {
    fontSize: 14,
    color: '#16A34A',
    fontWeight: '500',
  },
  tipBanner: {
    borderRadius: 20,
    padding: 16,
  },
  tipBody: {
    fontSize: 14,
    lineHeight: 20,
    color: '#334155',
  },
  reflSub: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 3,
    marginBottom: 12,
  },
  reflInput: {
    backgroundColor: '#F3F4F8',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 14,
    minHeight: 74,
    fontSize: 14.5,
    color: '#0F172A',
  },
});
