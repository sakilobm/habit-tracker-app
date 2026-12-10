import React, { useState } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { Text } from '../common/ThemedText';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle, Line, Text as SvgText } from 'react-native-svg';
import { HabitWithStatus } from '../../types/habit';
import { BeautifulHabitIcon } from '../home/BeautifulHabitIcon';
import { ACCENT_PALETTES, useSettingsStore } from '../../features/settings/stores/settingsStore';
import {
  ByTheNumbersItem,
  HeldTheLineData,
  TimeInvestedData,
  WhenYouShowUpData,
} from '../../features/stats/utils/progressExtraAnalytics';

export const ByTheNumbersCard: React.FC<{
  items: ByTheNumbersItem[];
  periodNoun: string;
  prevPeriodNoun: string;
  onPressHabit: (h: HabitWithStatus) => void;
}> = React.memo(({ items, periodNoun, prevPeriodNoun, onPressHabit }) => {
  const [expanded, setExpanded] = useState(false);
  const accent = ACCENT_PALETTES[useSettingsStore((s) => s.accentColor)];

  if (items.length === 0) return null;
  const visible = expanded ? items : items.slice(0, 4);

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>By the numbers</Text>
      <Text style={styles.cardSub}>{`What you logged ${periodNoun}, against ${prevPeriodNoun}`}</Text>

      <View style={styles.listCol}>
        {visible.map((row) => {
          const deltaColor =
            row.deltaTone === 'positive'
              ? '#16A34A'
              : row.deltaTone === 'negative'
                ? '#DC2626'
                : '#64748B';
          return (
            <Pressable
              key={row.habit.id}
              onPress={() => onPressHabit(row.habit)}
              style={({ pressed }) => [styles.numRow, pressed && { opacity: 0.78 }]}
            >
              <BeautifulHabitIcon icon={row.habit.icon} title={row.habit.title} size={42} filled />
              <View style={styles.rowTextCol}>
                <Text style={styles.rowTitle} numberOfLines={1}>
                  {row.habit.title}
                </Text>
                <Text style={styles.rowSub} numberOfLines={1}>
                  {`${row.loggedDays} ${row.loggedDays === 1 ? 'day' : 'days'} · best ${row.bestValueLabel}`}
                </Text>
              </View>
              <View style={styles.numRight}>
                <Text style={styles.numVal}>{row.totalValueLabel}</Text>
                <Text style={[styles.numDelta, { color: deltaColor }]}>{row.deltaLabel}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      {items.length > 4 && (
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

export const TimeInvestedCard: React.FC<{ data: TimeInvestedData }> = React.memo(({ data }) => (
  <View style={styles.card}>
    <Text style={styles.cardTitle}>Time invested</Text>
    <Text style={styles.cardSub}>
      {`${data.sessionsCount} ${data.sessionsCount === 1 ? 'session' : 'sessions'} across ${data.activeDaysCount} ${data.activeDaysCount === 1 ? 'day' : 'days'}`}
    </Text>

    <Text style={styles.bigHeroVal}>{data.totalLabel}</Text>

    <View style={styles.segBarTrack}>
      {data.segments.length === 0 ? (
        <View style={[styles.segPiece, { flex: 1, backgroundColor: '#E5E7EB' }]} />
      ) : (
        data.segments.map((seg) => (
          <View
            key={seg.habit.id}
            style={[
              styles.segPiece,
              {
                flex: Math.max(seg.minutes, 1),
                backgroundColor: seg.color,
              },
            ]}
          />
        ))
      )}
    </View>

    {data.segments.length > 0 && (
      <View style={styles.segLegendCol}>
        {data.segments.slice(0, 4).map((seg) => (
          <View key={seg.habit.id} style={styles.segLegendRow}>
            <View style={[styles.segDot, { backgroundColor: seg.color }]} />
            <Text style={styles.segName} numberOfLines={1}>
              {seg.habit.title}
            </Text>
            <Text style={styles.segDuration}>{seg.durationLabel}</Text>
            <Text style={styles.segPct}>{`${seg.sharePct}%`}</Text>
          </View>
        ))}
      </View>
    )}

    <View style={styles.kpiTriplet}>
      <View style={styles.kpiBox}>
        <Text style={styles.kpiVal}>{data.longestLabel}</Text>
        <Text style={styles.kpiLbl}>Longest</Text>
      </View>
      <View style={styles.kpiBox}>
        <Text style={styles.kpiVal}>{data.dailyAvgLabel}</Text>
        <Text style={styles.kpiLbl}>Daily avg</Text>
      </View>
      <View style={styles.kpiBox}>
        <Text style={styles.kpiVal}>{data.withTimerCount}</Text>
        <Text style={styles.kpiLbl}>With timer</Text>
      </View>
    </View>
  </View>
));

export const HeldTheLineCard: React.FC<{
  data: HeldTheLineData;
  onPressHabit: (h: HabitWithStatus) => void;
}> = React.memo(({ data, onPressHabit }) => (
  <View style={styles.card}>
    <View style={styles.heldHeaderRow}>
      <View style={{ flex: 1 }}>
        <Text style={styles.cardTitle}>Held the line</Text>
        <Text style={styles.cardSub}>
          Limits kept and things avoided, on days that are over
        </Text>
      </View>
      <View style={styles.heldRight}>
        <Text style={styles.heldPct}>{`${data.keptPct}%`}</Text>
        <Text style={styles.heldKept}>kept</Text>
      </View>
    </View>

    {data.items.length === 0 ? (
      <Text style={styles.emptyHint}>Add a limit or avoid habit to track compliance streaks.</Text>
    ) : (
      <View style={styles.heldList}>
        {data.items.map((item) => (
          <Pressable
            key={item.habit.id}
            onPress={() => onPressHabit(item.habit)}
            style={({ pressed }) => [styles.heldItem, pressed && { opacity: 0.78 }]}
          >
            <View style={styles.heldItemTop}>
              <BeautifulHabitIcon icon={item.habit.icon} title={item.habit.title} size={42} filled />
              <View style={styles.rowTextCol}>
                <Text style={styles.rowTitle} numberOfLines={1}>
                  {item.habit.title}
                </Text>
                <Text style={styles.rowSub}>
                  {`${item.underDays} of ${item.elapsedDays} days under · best run ${item.bestRun}`}
                </Text>
              </View>
              <View style={styles.heldRight}>
                <Text style={styles.underVal}>{item.underBudgetLabel}</Text>
                <Text style={styles.underSub}>under budget</Text>
              </View>
            </View>
            <View style={styles.heldBarTrack}>
              <View
                style={[
                  styles.heldBarFill,
                  { width: `${Math.max(8, Math.round(item.ratio * 100))}%` },
                ]}
              />
            </View>
          </Pressable>
        ))}
      </View>
    )}
  </View>
));

export const WhenYouShowUpCard: React.FC<{ data: WhenYouShowUpData }> = React.memo(({ data }) => {
  const accent = ACCENT_PALETTES[useSettingsStore((s) => s.accentColor)];
  const maxHr = Math.max(1, ...data.hourlyCounts);

  const cx = 74;
  const cy = 74;
  const innerR = 34;

  const periodRows: { icon: keyof typeof Ionicons.glyphMap; label: string; pct: number }[] = [
    { icon: 'partly-sunny-outline', label: 'Morning', pct: data.morningPct },
    { icon: 'sunny-outline', label: 'Afternoon', pct: data.afternoonPct },
    { icon: 'moon-outline', label: 'Evening', pct: data.eveningPct },
    { icon: 'cloudy-night-outline', label: 'Night', pct: data.nightPct },
  ];

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>When you show up</Text>
      <Text style={styles.cardSub}>{`${data.totalCheckIns} check-ins by time of day`}</Text>

      <View style={styles.clockSplit}>
        <View style={styles.clockWrap}>
          <Svg width={148} height={148} viewBox="0 0 148 148">
            <SvgText x={74} y={13} textAnchor="middle" fontSize="10" fill="#64748B">
              12a
            </SvgText>
            <SvgText x={138} y={77} textAnchor="middle" fontSize="10" fill="#64748B">
              6a
            </SvgText>
            <SvgText x={74} y={142} textAnchor="middle" fontSize="10" fill="#64748B">
              12p
            </SvgText>
            <SvgText x={10} y={77} textAnchor="middle" fontSize="10" fill="#64748B">
              6p
            </SvgText>

            {data.hourlyCounts.map((count, hr) => {
              const angleRad = ((hr / 24) * 360 - 90) * (Math.PI / 180);
              const ratio = count / maxHr;
              const barLen = count > 0 ? 8 + ratio * 22 : 5;
              const x1 = cx + Math.cos(angleRad) * innerR;
              const y1 = cy + Math.sin(angleRad) * innerR;
              const x2 = cx + Math.cos(angleRad) * (innerR + barLen);
              const y2 = cy + Math.sin(angleRad) * (innerR + barLen);
              const strokeCol =
                count === 0 ? '#E5E7EB' : ratio > 0.65 ? accent.primary : accent.soft;

              return (
                <Line
                  key={hr}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={strokeCol}
                  strokeWidth={count > 0 ? 4.5 : 3}
                  strokeLinecap="round"
                />
              );
            })}

            <Circle cx={cx} cy={cy} r={28} fill="#FFFFFF" />
          </Svg>

          <View style={styles.clockCenter}>
            <Text style={styles.clockPeak}>{data.busiestHourLabel}</Text>
            <Text style={styles.clockBusiest}>busiest</Text>
          </View>
        </View>

        <View style={styles.periodsCol}>
          {periodRows.map((p) => (
            <View key={p.label} style={styles.periodRow}>
              <Ionicons name={p.icon} size={16} color="#64748B" />
              <Text style={styles.periodLabel}>{p.label}</Text>
              <Text style={styles.periodPct}>{`${p.pct}%`}</Text>
            </View>
          ))}
        </View>
      </View>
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
  },
  cardSub: {
    fontSize: 12.5,
    color: '#64748B',
    marginTop: 2,
  },
  listCol: {
    marginTop: 14,
    gap: 14,
  },
  numRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rowTextCol: {
    flex: 1,
  },
  rowTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: '#0F172A',
  },
  rowSub: {
    fontSize: 12.5,
    color: '#64748B',
    marginTop: 2,
  },
  numRight: {
    alignItems: 'flex-end',
  },
  numVal: {
    fontSize: 14.5,
    fontWeight: '700',
    color: '#0F172A',
  },
  numDelta: {
    fontSize: 12.5,
    fontWeight: '500',
    marginTop: 2,
  },
  showAllBtn: {
    marginTop: 16,
    height: 44,
    borderRadius: 16,
    backgroundColor: '#F3F4F8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  showAllTxt: {
    fontSize: 14,
    fontWeight: '600',
  },
  bigHeroVal: {
    fontSize: 28,
    fontWeight: '800',
    color: '#0F172A',
    marginTop: 12,
    marginBottom: 12,
  },
  segBarTrack: {
    height: 9,
    borderRadius: 5,
    flexDirection: 'row',
    gap: 3,
    overflow: 'hidden',
    marginBottom: 14,
  },
  segPiece: {
    height: '100%',
    borderRadius: 4,
  },
  segLegendCol: {
    gap: 9,
    marginBottom: 16,
  },
  segLegendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  segDot: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
  },
  segName: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '500',
    color: '#0F172A',
  },
  segDuration: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
    marginRight: 8,
  },
  segPct: {
    fontSize: 13,
    color: '#64748B',
    minWidth: 34,
    textAlign: 'right',
  },
  kpiTriplet: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 2,
  },
  kpiBox: {
    flex: 1,
    backgroundColor: '#F4F5F9',
    borderRadius: 14,
    padding: 12,
  },
  kpiVal: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
  },
  kpiLbl: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  heldHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  heldRight: {
    alignItems: 'flex-end',
  },
  heldPct: {
    fontSize: 16.5,
    fontWeight: '700',
    color: '#0F172A',
  },
  heldKept: {
    fontSize: 12,
    color: '#64748B',
  },
  emptyHint: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 12,
  },
  heldList: {
    marginTop: 16,
    gap: 14,
  },
  heldItem: {
    gap: 10,
  },
  heldItemTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  underVal: {
    fontSize: 14,
    fontWeight: '700',
    color: '#15803D',
  },
  underSub: {
    fontSize: 12,
    color: '#64748B',
  },
  heldBarTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: '#F1F4F9',
    overflow: 'hidden',
  },
  heldBarFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: '#DC2626',
  },
  clockSplit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginTop: 14,
  },
  clockWrap: {
    width: 148,
    height: 148,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  clockCenter: {
    position: 'absolute',
    alignItems: 'center',
  },
  clockPeak: {
    fontSize: 15.5,
    fontWeight: '700',
    color: '#0F172A',
  },
  clockBusiest: {
    fontSize: 11.5,
    color: '#64748B',
  },
  periodsCol: {
    flex: 1,
    gap: 13,
  },
  periodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  periodLabel: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '500',
    color: '#334155',
  },
  periodPct: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
});
