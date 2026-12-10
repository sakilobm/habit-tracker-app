import React from 'react';
import { View, StyleSheet, Pressable, useWindowDimensions } from 'react-native';
import { Text } from '../common/ThemedText';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle } from 'react-native-svg';
import { ACCENT_PALETTES, AccentColorKey } from '../../features/settings/stores/settingsStore';
import {
  ActivityTrendBar,
  PerfectDayCell,
  RangeReportSummary,
  TopCategoryReportRow,
  TopHabitReportRow,
} from '../../features/reports/utils/reportAnalytics';
import { BeautifulHabitIcon } from '../home/BeautifulHabitIcon';
import { CardPatternBackdrop } from '../home/CardPatternBackdrop';

export const ReportMetricsGrid: React.FC<{
  report: RangeReportSummary;
  accentColor: AccentColorKey;
}> = React.memo(({ report, accentColor }) => {
  const accent = ACCENT_PALETTES[accentColor];

  return (
    <View style={styles.gridWrap}>
      <View style={styles.gridRow}>
        <View style={[styles.card, styles.halfCard]}>
          <CardPatternBackdrop />
          <Ionicons name="flame-outline" size={20} color="#B45309" />
          <Text style={styles.metricVal}>{`${report.topStreak}d`}</Text>
          <Text style={styles.metricSub} numberOfLines={1}>
            {`Streak · ${report.topStreakHabit}`}
          </Text>
        </View>

        <View style={[styles.card, styles.halfCard]}>
          <CardPatternBackdrop />
          <Ionicons name="ribbon-outline" size={20} color={accent.primary} />
          <Text style={styles.metricVal}>{`${report.bestStreak}d`}</Text>
          <Text style={styles.metricSub} numberOfLines={1}>
            {`Best · ${report.bestStreakHabit}`}
          </Text>
        </View>
      </View>

      <View style={styles.gridRow}>
        <View style={[styles.card, styles.halfCard]}>
          <CardPatternBackdrop />
          <Ionicons name="checkmark-circle-outline" size={20} color="#15803D" />
          <Text style={styles.metricVal}>{`${report.completedCount}`}</Text>
          <Text style={styles.metricSub} numberOfLines={1}>
            {`Completed · ${report.dueCount} due`}
          </Text>
        </View>

        <View style={[styles.card, styles.halfCard]}>
          <CardPatternBackdrop />
          <Ionicons name="trending-up-outline" size={20} color={accent.primary} />
          <Text style={styles.metricVal}>{`${report.consistencyPct}%`}</Text>
          <Text style={styles.metricSub} numberOfLines={1}>
            Consistency
          </Text>
        </View>
      </View>
    </View>
  );
});

export const ReportOverviewDonutCard: React.FC<{
  perfectDays: number;
  totalDays: number;
  habitsTracked: number;
  completions: number;
  pct: number;
  accentColor: AccentColorKey;
}> = React.memo(({ perfectDays, totalDays, habitsTracked, completions, pct, accentColor }) => {
  const accent = ACCENT_PALETTES[accentColor];
  const size = 112;
  const strokeWidth = 11;
  const r = (size - strokeWidth) / 2;
  const c = 2 * Math.PI * r;
  const dashOffset = c * (1 - Math.max(0, Math.min(100, pct)) / 100);

  return (
    <View style={styles.card}>
      <CardPatternBackdrop />
      <Text style={styles.cardHeading}>Overview</Text>
      <View style={styles.overviewBody}>
        <View style={styles.overviewStatsCol}>
          <View style={styles.overviewRow}>
            <Text style={styles.overviewLabel}>Perfect days</Text>
            <Text style={styles.overviewValue}>{`${perfectDays}/${totalDays}`}</Text>
          </View>
          <View style={styles.overviewRow}>
            <Text style={styles.overviewLabel}>Habits tracked</Text>
            <Text style={styles.overviewValue}>{`${habitsTracked}`}</Text>
          </View>
          <View style={styles.overviewRow}>
            <Text style={styles.overviewLabel}>Completions</Text>
            <Text style={styles.overviewValue}>{`${completions}`}</Text>
          </View>
        </View>

        <View style={styles.donutWrap}>
          <Svg width={size} height={size}>
            <Circle
              cx={size / 2}
              cy={size / 2}
              r={r}
              stroke="#E5E7EB"
              strokeWidth={strokeWidth}
              fill="none"
            />
            {pct > 0 && (
              <Circle
                cx={size / 2}
                cy={size / 2}
                r={r}
                stroke={accent.primary}
                strokeWidth={strokeWidth}
                fill="none"
                strokeDasharray={`${c} ${c}`}
                strokeDashoffset={dashOffset}
                strokeLinecap="round"
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
              />
            )}
          </Svg>
          <View style={styles.donutCenter}>
            <Text style={styles.donutPct}>{`${pct}%`}</Text>
            <Text style={styles.donutSub}>Complete</Text>
          </View>
        </View>
      </View>
    </View>
  );
});

export const ReportActivityTrendCard: React.FC<{
  bars: ActivityTrendBar[];
  maxDue: number;
  selectedIdx: number | null;
  selectedBar: ActivityTrendBar | null;
  accentColor: AccentColorKey;
  onSelectBar: (idx: number) => void;
}> = React.memo(({ bars, maxDue, selectedIdx, selectedBar, accentColor, onSelectBar }) => {
  const accent = ACCENT_PALETTES[accentColor];
  const stepMax = Math.max(1, maxDue);
  const yTicks = [stepMax, Math.round((stepMax * 2) / 3), Math.round(stepMax / 3), 0];
  const isDense = bars.length > 9;

  return (
    <View style={styles.card}>
      <CardPatternBackdrop />
      <View style={styles.trendTop}>
        <Text style={[styles.cardHeading, { marginBottom: 0 }]}>Activity Trend</Text>
        <View style={styles.legendRow}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: accent.primary }]} />
            <Text style={styles.legendTxt}>Complete</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#CBD5E1' }]} />
            <Text style={styles.legendTxt}>Incomplete</Text>
          </View>
        </View>
      </View>

      <View style={styles.chartArea}>
        <View style={styles.yAxisCol}>
          {yTicks.map((tick, i) => (
            <Text key={`${tick}_${i}`} style={styles.yTick}>
              {tick}
            </Text>
          ))}
        </View>

        <View style={styles.barsArea}>
          {bars.map((bar, idx) => {
            const totalRatio = Math.max(0.06, bar.due / stepMax);
            const doneRatio = bar.due > 0 ? bar.done / bar.due : 0;
            const selected = selectedIdx === idx;
            return (
              <Pressable
                key={`${bar.fullLabel}_${idx}`}
                onPress={() => onSelectBar(idx)}
                style={styles.barPressable}
              >
                <View style={styles.barSlot}>
                  <View
                    style={[
                      styles.barTrackOuter,
                      {
                        width: isDense ? 14 : 22,
                        height: `${Math.round(totalRatio * 100)}%`,
                        borderColor: selected ? accent.primary : 'transparent',
                        borderWidth: selected ? 1.5 : 0,
                      },
                    ]}
                  >
                    {doneRatio > 0 && (
                      <View
                        style={[
                          styles.barDoneFill,
                          {
                            height: `${Math.round(doneRatio * 100)}%`,
                            backgroundColor: accent.primary,
                          },
                        ]}
                      />
                    )}
                  </View>
                </View>
                <Text
                  style={[
                    styles.barXLabel,
                    selected && { color: accent.primary, fontWeight: '700' },
                  ]}
                  numberOfLines={1}
                >
                  {bar.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {selectedBar ? (
        <View style={[styles.breakdownPill, { backgroundColor: accent.tint }]}>
          <Text style={[styles.breakdownTxt, { color: accent.primary }]}>
            {`${selectedBar.fullLabel}: ${selectedBar.done}/${selectedBar.due} completed (${selectedBar.pct}%)`}
          </Text>
        </View>
      ) : (
        <Text style={styles.tapHint}>Tap a bar to see its breakdown.</Text>
      )}
    </View>
  );
});

export const ReportPerfectDaysGrid: React.FC<{
  cells: PerfectDayCell[];
  accentColor: AccentColorKey;
}> = React.memo(({ cells, accentColor }) => {
  const accent = ACCENT_PALETTES[accentColor];
  const { width: windowWidth } = useWindowDimensions();
  const cols = 16;
  const rows = 7;
  const availWidth = windowWidth - 64;
  const gap = 5;
  const cellSize = Math.floor((availWidth - gap * (cols - 1)) / cols);

  const columns: PerfectDayCell[][] = [];
  for (let c = 0; c < cols; c++) {
    columns.push(cells.slice(c * rows, (c + 1) * rows));
  }

  return (
    <View style={styles.card}>
      <CardPatternBackdrop />
      <Text style={styles.cardHeading}>Perfect Days</Text>
      <View style={[styles.heatmapRow, { gap }]}>
        {columns.map((col, ci) => (
          <View key={`col_${ci}`} style={{ gap }}>
            {col.map((cell) => {
              const bg = !cell.inPeriod
                ? '#F7F8FC'
                : cell.ratio >= 0.999
                  ? accent.primary
                  : cell.ratio > 0
                    ? accent.soft
                    : '#F2F4F8';
              return (
                <View
                  key={cell.dateStr}
                  style={{
                    width: cellSize,
                    height: cellSize,
                    borderRadius: 4,
                    backgroundColor: bg,
                  }}
                />
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
});

export const TopHabitsCard: React.FC<{
  rows: TopHabitReportRow[];
  accentColor: AccentColorKey;
  onPressHabit?: (habitId: string) => void;
}> = React.memo(({ rows, accentColor, onPressHabit }) => {
  const accent = ACCENT_PALETTES[accentColor];

  return (
    <View style={styles.card}>
      <CardPatternBackdrop />
      <Text style={styles.cardHeading}>Top Habits</Text>
      {rows.length === 0 ? (
        <Text style={styles.emptyLine}>No habits tracked in this period.</Text>
      ) : (
        <View style={styles.listCol}>
          {rows.map((item, idx) => (
            <Pressable
              key={item.habit.id}
              onPress={() => onPressHabit?.(item.habit.id)}
              style={({ pressed }) => [
                styles.itemRow,
                idx === rows.length - 1 && styles.itemRowLast,
                pressed && { opacity: 0.78 },
              ]}
            >
              <BeautifulHabitIcon
                icon={item.habit.icon}
                title={item.habit.title}
                size={42}
                filled
              />
              <View style={styles.itemTextCol}>
                <Text style={styles.itemName} numberOfLines={1}>
                  {item.habit.title}
                </Text>
                <Text style={styles.itemSub}>
                  {`${item.doneDays}/${item.dueDays} days · ${item.habit.currentStreak}d streak`}
                </Text>
              </View>
              <Text style={[styles.itemPct, { color: accent.primary }]}>{`${item.pct}%`}</Text>
              <Ionicons name="chevron-forward" size={16} color="#94A3B8" />
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
});

export const TopCategoriesCard: React.FC<{
  rows: TopCategoryReportRow[];
  accentColor: AccentColorKey;
}> = React.memo(({ rows, accentColor }) => {
  const accent = ACCENT_PALETTES[accentColor];

  return (
    <View style={styles.card}>
      <CardPatternBackdrop />
      <Text style={styles.cardHeading}>Top Categories</Text>
      {rows.length === 0 ? (
        <Text style={styles.emptyLine}>No category activity recorded.</Text>
      ) : (
        <View style={styles.listCol}>
          {rows.map((cat, idx) => (
            <View
              key={cat.id}
              style={[styles.itemRow, idx === rows.length - 1 && styles.itemRowLast]}
            >
              <View style={[styles.catSquircle, { backgroundColor: cat.bgTint }]}>
                {!cat.isUncategorized && (
                  <Ionicons
                    name={(cat.icon as keyof typeof Ionicons.glyphMap) || 'layers-outline'}
                    size={19}
                    color={cat.color}
                  />
                )}
              </View>
              <View style={styles.itemTextCol}>
                <Text style={styles.itemName} numberOfLines={1}>
                  {cat.name}
                </Text>
                <Text style={styles.itemSub}>
                  {`${cat.habitCount} ${cat.habitCount === 1 ? 'habit' : 'habits'} · ${cat.doneDays}/${cat.dueDays} days`}
                </Text>
              </View>
              <Text style={[styles.itemPct, { color: accent.primary }]}>{`${cat.pct}%`}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  gridWrap: {
    gap: 12,
  },
  gridRow: {
    flexDirection: 'row',
    gap: 12,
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
  halfCard: {
    flex: 1,
    paddingVertical: 15,
  },
  metricVal: {
    fontSize: 23,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 8,
  },
  metricSub: {
    fontSize: 12.5,
    color: '#64748B',
    marginTop: 3,
  },
  cardHeading: {
    fontSize: 16.5,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 14,
  },
  overviewBody: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  overviewStatsCol: {
    flex: 1,
    gap: 14,
  },
  overviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  overviewLabel: {
    fontSize: 13.5,
    color: '#64748B',
  },
  overviewValue: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  donutWrap: {
    width: 112,
    height: 112,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  donutCenter: {
    position: 'absolute',
    alignItems: 'center',
  },
  donutPct: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
  },
  donutSub: {
    fontSize: 12,
    color: '#64748B',
  },
  trendTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendTxt: {
    fontSize: 12.5,
    color: '#64748B',
  },
  chartArea: {
    flexDirection: 'row',
    height: 150,
    gap: 10,
  },
  yAxisCol: {
    justifyContent: 'space-between',
    paddingBottom: 22,
  },
  yTick: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'right',
    minWidth: 16,
  },
  barsArea: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  barPressable: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  barSlot: {
    flex: 1,
    width: '100%',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  barTrackOuter: {
    borderRadius: 6,
    backgroundColor: '#CBD5E1',
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barDoneFill: {
    width: '100%',
    borderRadius: 5,
  },
  barXLabel: {
    fontSize: 11.5,
    color: '#64748B',
  },
  tapHint: {
    marginTop: 14,
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
  },
  breakdownPill: {
    marginTop: 14,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignSelf: 'center',
  },
  breakdownTxt: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  heatmapRow: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  listCol: {
    marginTop: -4,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F5FA',
  },
  itemRowLast: {
    borderBottomWidth: 0,
    paddingBottom: 2,
  },
  itemTextCol: {
    flex: 1,
  },
  itemName: {
    fontSize: 14.5,
    fontWeight: '600',
    color: '#0F172A',
  },
  itemSub: {
    fontSize: 12.5,
    color: '#64748B',
    marginTop: 2,
  },
  itemPct: {
    fontSize: 14.5,
    fontWeight: '600',
  },
  catSquircle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyLine: {
    fontSize: 13.5,
    color: '#64748B',
  },
});
