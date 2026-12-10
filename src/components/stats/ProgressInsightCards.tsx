import React, { useState } from 'react';
import { View, StyleSheet, Pressable, ScrollView } from 'react-native';
import { Text } from '../common/ThemedText';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Polygon } from 'react-native-svg';
import { CardPatternBackdrop } from '../home/CardPatternBackdrop';
import { ACCENT_PALETTES, useSettingsStore } from '../../features/settings/stores/settingsStore';
import {
  CategoryStatItem,
  InYourWordsItem,
  MilestoneBadgeItem,
  WhatChangedItem,
} from '../../features/stats/utils/progressExtraAnalytics';

export const CategoriesBreakdownCard: React.FC<{ items: CategoryStatItem[] }> = React.memo(({
  items,
}) => {
  if (items.length === 0) return null;

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Categories</Text>
      <Text style={styles.cardSub}>Where your check-ins went</Text>

      <View style={styles.catSegTrack}>
        {items.map((cat) => (
          <View
            key={cat.id}
            style={[
              styles.catSegPiece,
              {
                flex: Math.max(cat.doneCount, 1),
                backgroundColor: cat.color === '#64748B' ? '#4B5563' : cat.color,
              },
            ]}
          />
        ))}
      </View>

      <View style={styles.catList}>
        {items.map((cat) => (
          <View key={cat.id} style={styles.catRow}>
            <View style={[styles.catSquircle, { backgroundColor: cat.bgTint }]}>
              <Ionicons
                name={(cat.icon as keyof typeof Ionicons.glyphMap) || 'pie-chart-outline'}
                size={19}
                color={cat.color}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.catName} numberOfLines={1}>
                {cat.name}
              </Text>
              <Text style={styles.catSub}>
                {`${cat.habitCount} ${cat.habitCount === 1 ? 'habit' : 'habits'} · ${cat.doneCount} of ${cat.dueCount} done`}
              </Text>
            </View>
            <Text style={styles.catPct}>{`${cat.pct}%`}</Text>
          </View>
        ))}
      </View>
    </View>
  );
});

const HexagonBadge: React.FC<{ days: number; tier: MilestoneBadgeItem['tier'] }> = ({
  days,
  tier,
}) => {
  const fill = tier === 'gold' ? '#FBBF24' : tier === 'silver' ? '#CBD5E1' : '#D99B66';
  const stroke = tier === 'gold' ? '#B45309' : tier === 'silver' ? '#64748B' : '#92400E';

  return (
    <View style={styles.hexWrap}>
      <Svg width={58} height={58} viewBox="0 0 60 60">
        <Polygon
          points="30,4 52,17 52,43 30,56 8,43 8,17"
          fill={fill}
          stroke={stroke}
          strokeWidth={3}
        />
      </Svg>
      <View style={styles.hexInner}>
        <Text style={[styles.hexDaysNum, { color: stroke }]}>{days}</Text>
        <Text style={[styles.hexDaysLbl, { color: stroke }]}>DAYS</Text>
      </View>
    </View>
  );
};

export const MilestonesCard: React.FC<{
  items: MilestoneBadgeItem[];
  periodNoun: string;
}> = React.memo(({ items, periodNoun }) => (
  <View style={styles.card}>
    <Text style={styles.cardTitle}>Milestones</Text>
    <Text style={styles.cardSub}>
      {`${items.length} ${items.length === 1 ? 'badge' : 'badges'} earned ${periodNoun}`}
    </Text>

    {items.length === 0 ? (
      <Text style={styles.emptyHint}>Reach a 3-day, 7-day, or 30-day streak to earn badges.</Text>
    ) : (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.badgesScroll}
      >
        {items.map((badge) => (
          <View key={badge.id} style={styles.badgeTile}>
            <CardPatternBackdrop />
            <HexagonBadge days={badge.daysTarget} tier={badge.tier} />
            <Text style={styles.badgeTitle} numberOfLines={1}>
              {badge.habitTitle}
            </Text>
            <Text style={styles.badgeSub}>{`Streak · ${badge.earnedDateLabel}`}</Text>
          </View>
        ))}
      </ScrollView>
    )}
  </View>
));

export const WhatChangedCard: React.FC<{ items: WhatChangedItem[] }> = React.memo(({ items }) => {
  const [expanded, setExpanded] = useState(false);
  const accent = ACCENT_PALETTES[useSettingsStore((s) => s.accentColor)];

  if (items.length === 0) return null;
  const visible = expanded ? items : items.slice(0, 5);

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>What changed</Text>
      <Text style={styles.cardSub}>Dots on the trend chart mark these</Text>

      <View style={styles.changedList}>
        {visible.map((row) => (
          <View key={row.id} style={styles.changedRow}>
            <View style={styles.dateBadgeCol}>
              <Text style={styles.dateMonth}>{row.monthLabel}</Text>
              <Text style={styles.dateDay}>{row.dayNumber}</Text>
            </View>
            <View style={styles.sproutBox}>
              <Ionicons name="leaf-outline" size={17} color="#15803D" />
            </View>
            <Text style={styles.changedTxt} numberOfLines={1}>
              <Text style={styles.changedAction}>{`${row.actionLabel} `}</Text>
              <Text style={styles.changedHabit}>{row.habitTitle}</Text>
            </Text>
          </View>
        ))}
      </View>

      {items.length > 5 && (
        <Pressable
          onPress={() => setExpanded((p) => !p)}
          style={({ pressed }) => [styles.showAllBtn, pressed && { opacity: 0.78 }]}
        >
          <Text style={[styles.showAllTxt, { color: accent.primary }]}>
            {expanded ? 'Show less' : `Show all ${items.length}`}
          </Text>
        </Pressable>
      )}
    </View>
  );
});

export const InYourWordsCard: React.FC<{ items: InYourWordsItem[] }> = React.memo(({ items }) => {
  const accent = ACCENT_PALETTES[useSettingsStore((s) => s.accentColor)];

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>In your words</Text>
      <Text style={styles.cardSub}>
        {`${items.length} ${items.length === 1 ? 'note' : 'notes'}`}
      </Text>

      {items.length === 0 ? (
        <Text style={styles.emptyHint}>Notes added to daily habit check-ins appear here.</Text>
      ) : (
        <View style={styles.quotesCol}>
          {items.slice(0, 5).map((note) => (
            <View key={note.id} style={styles.quoteSurface}>
              <CardPatternBackdrop />
              <Text style={[styles.quoteMark, { color: accent.primary }]}>“</Text>
              <Text style={styles.quoteBody}>{note.text}</Text>
              <Text style={styles.quoteSource}>{note.sourceLabel}</Text>
            </View>
          ))}
        </View>
      )}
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
  cardTitle: { fontSize: 16.5, fontWeight: '700', color: '#0F172A' },
  cardSub: { fontSize: 12.5, color: '#64748B', marginTop: 2 },
  emptyHint: { fontSize: 13, color: '#64748B', marginTop: 12 },
  catSegTrack: {
    height: 9,
    borderRadius: 5,
    flexDirection: 'row',
    gap: 3,
    marginTop: 14,
    marginBottom: 14,
    overflow: 'hidden',
  },
  catSegPiece: { height: '100%', borderRadius: 4 },
  catList: { gap: 13 },
  catRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  catSquircle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  catName: { fontSize: 14.5, fontWeight: '700', color: '#0F172A' },
  catSub: { fontSize: 12.5, color: '#64748B', marginTop: 1 },
  catPct: { fontSize: 14.5, fontWeight: '700', color: '#0F172A' },
  badgesScroll: { gap: 12, paddingTop: 14 },
  badgeTile: {
    width: 126,
    backgroundColor: '#F6F7FB',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#ECEFF6',
    padding: 13,
    alignItems: 'center',
    overflow: 'hidden',
  },
  hexWrap: {
    width: 58,
    height: 58,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    position: 'relative',
  },
  hexInner: {
    position: 'absolute',
    alignItems: 'center',
  },
  hexDaysNum: { fontSize: 15.5, fontWeight: '800', lineHeight: 17 },
  hexDaysLbl: { fontSize: 8.5, fontWeight: '800', letterSpacing: 0.4 },
  badgeTitle: { fontSize: 13.5, fontWeight: '700', color: '#0F172A', textAlign: 'center' },
  badgeSub: { fontSize: 11.5, color: '#64748B', marginTop: 2 },
  changedList: { marginTop: 14, gap: 13 },
  changedRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dateBadgeCol: { width: 32, alignItems: 'center' },
  dateMonth: { fontSize: 10, fontWeight: '600', color: '#64748B' },
  dateDay: { fontSize: 16, fontWeight: '700', color: '#0F172A', lineHeight: 19 },
  sproutBox: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: '#E8F5EC',
    justifyContent: 'center',
    alignItems: 'center',
  },
  changedTxt: { flex: 1, fontSize: 14 },
  changedAction: { color: '#64748B' },
  changedHabit: { fontWeight: '700', color: '#0F172A' },
  showAllBtn: {
    marginTop: 16,
    height: 44,
    borderRadius: 16,
    backgroundColor: '#F3F4F8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  showAllTxt: { fontSize: 14, fontWeight: '600' },
  quotesCol: { marginTop: 14, gap: 10 },
  quoteSurface: {
    backgroundColor: '#F4F5FA',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#ECEFF6',
    padding: 15,
    overflow: 'hidden',
  },
  quoteMark: { fontSize: 28, lineHeight: 28, fontWeight: '800', marginBottom: 4 },
  quoteBody: { fontSize: 14.5, fontWeight: '600', color: '#0F172A', lineHeight: 20 },
  quoteSource: { fontSize: 12, color: '#64748B', marginTop: 6 },
});
