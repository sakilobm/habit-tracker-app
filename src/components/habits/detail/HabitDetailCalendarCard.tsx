import React from 'react';
import { View, StyleSheet, Pressable, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Rect } from 'react-native-svg';
import { Text } from '../../common/ThemedText';
import { CardPatternBackdrop } from '../../home/CardPatternBackdrop';
import {
  DetailCalendarCell,
  DetailCalendarPeriod,
} from '../../../features/habits/hooks/useHabitDetail';

const WEEKDAY_HEADERS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

interface CalendarCardProps {
  calPeriod: DetailCalendarPeriod;
  calOffset: number;
  calTitle: string;
  weekCells: DetailCalendarCell[];
  monthCells: DetailCalendarCell[];
  yearWeeks: { dateStr: string; completed: boolean; monthIdx: number }[][];
  yearMonthMarkers: { label: string; weekIndex: number }[];
  accentPrimary: string;
  accentTint: string;
  onSelectPeriod: (p: DetailCalendarPeriod) => void;
  onStepPeriod: (d: number) => void;
  onResetToday: () => void;
  onToggleDate: (dateStr: string) => void;
}

/**
 * Interactive Habit Detail Calendar Card supporting W (Week), M (Month), and Y (52-week Heatmap).
 */
export const HabitDetailCalendarCard: React.FC<CalendarCardProps> = React.memo(
  ({
    calPeriod,
    calOffset,
    calTitle,
    weekCells,
    monthCells,
    yearWeeks,
    yearMonthMarkers,
    accentPrimary,
    accentTint,
    onSelectPeriod,
    onStepPeriod,
    onResetToday,
    onToggleDate,
  }) => {
    const { width: windowWidth } = useWindowDimensions();
    const innerWidth = windowWidth - 64;
    const cellSize = Math.max(34, Math.floor((innerWidth - 36) / 7));

    // SVG heatmap grid geometry for Y mode
    const numCols = Math.max(yearWeeks.length, 1);
    const svgPad = 2;
    const stepX = (innerWidth - svgPad * 2) / Math.min(24, numCols);
    const cellSq = Math.max(8, Math.floor(stepX - 3));
    const displayCols = calPeriod === 'Y' ? yearWeeks.slice(0, 24) : [];

    return (
      <View style={styles.card}>
        <CardPatternBackdrop />

        {/* Top Control Row */}
        <View style={styles.topRow}>
          <Text style={styles.titleTxt} numberOfLines={1}>
            {calTitle}
          </Text>

          <View style={styles.controlsRight}>
            {calOffset !== 0 && (
              <Pressable
                onPress={onResetToday}
                style={[styles.resetPill, { backgroundColor: accentTint, borderColor: `${accentPrimary}44` }]}
              >
                <Ionicons name="return-down-back" size={15} color="#0F172A" />
              </Pressable>
            )}

            <View style={styles.stepPill}>
              <Pressable onPress={() => onStepPeriod(-1)} style={styles.stepHalf} hitSlop={6}>
                <Ionicons name="chevron-back" size={16} color="#0F172A" />
              </Pressable>
              <View style={styles.stepDivider} />
              <Pressable
                disabled={calOffset >= 0}
                onPress={() => onStepPeriod(1)}
                style={styles.stepHalf}
                hitSlop={6}
              >
                <Ionicons
                  name="chevron-forward"
                  size={16}
                  color={calOffset >= 0 ? '#CBD5E1' : '#0F172A'}
                />
              </Pressable>
            </View>

            <View style={styles.segPill}>
              {(['W', 'M', 'Y'] as DetailCalendarPeriod[]).map((p) => {
                const active = p === calPeriod;
                return (
                  <Pressable
                    key={p}
                    onPress={() => onSelectPeriod(p)}
                    style={[
                      styles.segBtn,
                      active && [styles.segBtnActive, { backgroundColor: accentTint, borderColor: `${accentPrimary}55` }],
                    ]}
                  >
                    <Text style={[styles.segTxt, active && styles.segTxtActive]}>{p}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>

        {/* W Mode (Screenshot 6) */}
        {calPeriod === 'W' && (
          <View>
            <View style={styles.wkHeadersRow}>
              {WEEKDAY_HEADERS.map((h) => (
                <Text key={h} style={[styles.wkHdr, { width: cellSize }]}>
                  {h}
                </Text>
              ))}
            </View>
            <View style={styles.gridRow}>
              {weekCells.map((c) => (
                <Pressable
                  key={c.dateStr}
                  disabled={c.isFuture}
                  onPress={() => onToggleDate(c.dateStr)}
                  style={[
                    styles.dayBox,
                    { width: cellSize, height: cellSize },
                    c.isCompleted && { backgroundColor: accentPrimary },
                    c.isToday && !c.isCompleted && { borderWidth: 1.5, borderColor: accentPrimary, backgroundColor: '#FFFFFF' },
                  ]}
                >
                  <Text
                    style={[
                      styles.dayNum,
                      c.isCompleted && styles.dayNumWhite,
                      c.isFuture && styles.dayNumMuted,
                    ]}
                  >
                    {c.dayNumber}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {/* M Mode (Screenshot 1) */}
        {calPeriod === 'M' && (
          <View>
            <View style={styles.wkHeadersRow}>
              {WEEKDAY_HEADERS.map((h) => (
                <Text key={h} style={[styles.wkHdr, { width: cellSize }]}>
                  {h}
                </Text>
              ))}
            </View>
            <View style={styles.monthWrap}>
              {monthCells.map((c) => (
                <Pressable
                  key={c.dateStr}
                  disabled={c.isFuture || !c.isInMonth}
                  onPress={() => onToggleDate(c.dateStr)}
                  style={[
                    styles.dayBox,
                    { width: cellSize, height: cellSize },
                    !c.isInMonth && styles.dayBoxEmpty,
                    c.isInMonth && c.isCompleted && { backgroundColor: accentPrimary },
                    c.isInMonth && c.isToday && !c.isCompleted && { borderWidth: 1.5, borderColor: accentPrimary, backgroundColor: '#FFFFFF' },
                  ]}
                >
                  <Text
                    style={[
                      styles.dayNum,
                      !c.isInMonth && styles.dayNumOut,
                      c.isInMonth && c.isCompleted && styles.dayNumWhite,
                    ]}
                  >
                    {c.dayNumber}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {/* Y Mode (Screenshot 7) */}
        {calPeriod === 'Y' && (
          <View style={{ marginTop: 10 }}>
            <View style={styles.yearLabelsRow}>
              {yearMonthMarkers.slice(0, 5).map((m) => (
                <Text key={`${m.label}_${m.weekIndex}`} style={styles.yearMonthLbl}>
                  {m.label}
                </Text>
              ))}
            </View>
            <Svg width={innerWidth} height={7 * (cellSq + 3) + 4}>
              {displayCols.map((col, wIdx) =>
                col.map((cell, rIdx) => (
                  <Rect
                    key={cell.dateStr}
                    x={svgPad + wIdx * stepX}
                    y={rIdx * (cellSq + 3)}
                    width={cellSq}
                    height={cellSq}
                    rx={3.5}
                    fill={
                      cell.monthIdx === -1
                        ? 'transparent'
                        : cell.completed
                          ? accentPrimary
                          : '#ECEFF6'
                    }
                  />
                ))
              )}
            </Svg>
          </View>
        )}
      </View>
    );
  }
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#EAECEF',
    overflow: 'hidden',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
    gap: 8,
  },
  titleTxt: { flex: 1, fontSize: 16.5, fontWeight: '700', color: '#0F172A' },
  controlsRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  resetPill: {
    width: 32,
    height: 30,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    height: 30,
  },
  stepHalf: { paddingHorizontal: 8, height: '100%', justifyContent: 'center' },
  stepDivider: { width: 1, height: 14, backgroundColor: '#CBD5E1' },
  segPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    padding: 2,
    gap: 2,
  },
  segBtn: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  segBtnActive: { backgroundColor: '#EEF2FF' },
  segTxt: { fontSize: 12.5, fontWeight: '600', color: '#475569' },
  segTxtActive: { fontWeight: '800', color: '#0F172A' },
  wkHeadersRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  wkHdr: { textAlign: 'center', fontSize: 12, fontWeight: '500', color: '#64748B' },
  gridRow: { flexDirection: 'row', justifyContent: 'space-between' },
  monthWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 6,
  },
  dayBox: {
    borderRadius: 12,
    backgroundColor: '#F4F5FA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayBoxEmpty: { backgroundColor: 'transparent' },
  dayNum: { fontSize: 14, fontWeight: '600', color: '#0F172A' },
  dayNumWhite: { color: '#FFFFFF', fontWeight: '700' },
  dayNumOut: { color: '#CBD5E1', fontWeight: '500' },
  dayNumMuted: { color: '#94A3B8' },
  yearLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingRight: 28,
    marginBottom: 8,
  },
  yearMonthLbl: { fontSize: 12.5, fontWeight: '500', color: '#64748B' },
});
