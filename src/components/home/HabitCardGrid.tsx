import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Text } from '../common/ThemedText';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';
import { HabitWithStatus } from '../../types/habit';
import { HabitHeatmapData } from '../../features/habits/hooks/useHomeHabits';
import { BeautifulHabitIcon } from './BeautifulHabitIcon';
import { getCardPresetAppearance, HabitCardSurfaceDecor } from './HabitCardSurface';
import {
  ACCENT_PALETTES,
  CORNER_RADIUS_VALUES,
  useSettingsStore,
} from '../../features/settings/stores/settingsStore';

interface HabitCardGridProps {
  habit: HabitWithStatus;
  heatmap?: HabitHeatmapData;
  onPress: (habit: HabitWithStatus) => void;
  onToggle: (habitId: string) => void;
}

// 15 cols * 16 + 14 * 4 = 296 viewBox width; 7 rows * 16 + 6 * 4 = 136 viewBox height
const HEATMAP_VB_W = 296;
const HEATMAP_VB_H = 136;
const WEEKDAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

/**
 * 3rd Filter Mode: Habit Contribution Heatmap Card
 * Renders a 15-week (105-day) rounded-square contribution matrix using 4 batched SVG Paths
 * for instant <2ms mounting, alongside quick check-in toggle and streak summary.
 */
export const HabitCardGrid: React.FC<HabitCardGridProps> = React.memo(({
  habit,
  heatmap,
  onPress,
  onToggle,
}) => {
  const cardStyle = useSettingsStore((s) => s.cardStyle);
  const cornerRadiusLevel = useSettingsStore((s) => s.cornerRadiusLevel);
  const accent = ACCENT_PALETTES[useSettingsStore((s) => s.accentColor)];
  const cardRadius = CORNER_RADIUS_VALUES[cornerRadiusLevel] ?? 24;
  const presetSurface = getCardPresetAppearance(cardStyle, accent);

  const completionPct = habit.isCompleted
    ? 100
    : Math.round((habit.currentValue / Math.max(habit.targetCount, 1)) * 100);
  const streakLabel = habit.currentStreak > 0 ? `${habit.currentStreak}d streak` : '0d streak';

  return (
    <TouchableOpacity
      style={[
        styles.card,
        presetSurface.container,
        { borderRadius: cardRadius },
        habit.isCompleted && styles.cardCompleted,
      ]}
      onPress={() => onPress(habit)}
      activeOpacity={0.88}
    >
      <HabitCardSurfaceDecor
        cardStyle={cardStyle}
        accent={accent}
        isCompleted={habit.isCompleted}
        uid={`grid_${habit.id}`}
      />

      {/* Header Row: Icon, Title, Meta Chips & Quick Today Check Toggle */}
      <View style={styles.topRow}>
        <BeautifulHabitIcon
          icon={habit.icon}
          title={habit.title}
          size={presetSurface.isCompact ? 40 : 44}
          filled={presetSurface.useFilledIcon}
          halo={presetSurface.iconHalo}
        />

        <View style={styles.textContainer}>
          <Text style={styles.title} numberOfLines={1}>
            {habit.title}
          </Text>

          <View style={styles.metaRow}>
            <View style={styles.metaChip}>
              <Ionicons name="flash-outline" size={12.5} color="#64748B" />
              <Text style={styles.metaText}>{streakLabel}</Text>
            </View>
            <View style={styles.dividerDot} />
            <View style={styles.metaChip}>
              <Ionicons name="disc-outline" size={12.5} color="#64748B" />
              <Text style={styles.metaText}>{completionPct}%</Text>
            </View>
            <View style={styles.dividerDot} />
            <View style={styles.metaChip}>
              <Ionicons name="repeat-outline" size={12.5} color="#64748B" />
              <Text style={styles.metaText}>Every day</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.checkButton, habit.isCompleted && [styles.checkButtonCompleted, { backgroundColor: accent.primary }]]}
          onPress={() => onToggle(habit.id)}
          activeOpacity={0.7}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          {habit.isCompleted && <Ionicons name="checkmark" size={17} color="#FFFFFF" />}
        </TouchableOpacity>
      </View>

      {/* 15-Week Contribution Heatmap Matrix */}
      {heatmap && (
        <View style={styles.heatmapRow}>
          {/* Day-of-week subtle guide column */}
          <View style={styles.weekdayCol}>
            {WEEKDAY_LETTERS.map((letter, idx) => (
              <Text key={idx} style={styles.weekdayLetter}>
                {idx % 2 === 0 ? letter : ''}
              </Text>
            ))}
          </View>

          <View style={styles.svgGridWrap}>
            <Svg
              width="100%"
              height={122}
              viewBox={`0 0 ${HEATMAP_VB_W} ${HEATMAP_VB_H}`}
              preserveAspectRatio="xMidYMid meet"
            >
              {heatmap.futurePath.length > 0 && <Path d={heatmap.futurePath} fill="#F4F5FA" />}
              {heatmap.missedPath.length > 0 && <Path d={heatmap.missedPath} fill="#E6E9F4" />}
              {heatmap.todayPath.length > 0 && (
                <Path
                  d={heatmap.todayPath}
                  fill={accent.tint}
                  stroke={accent.primary}
                  strokeWidth={1.6}
                />
              )}
              {heatmap.donePath.length > 0 && <Path d={heatmap.donePath} fill={accent.primary} />}
            </Svg>
          </View>
        </View>
      )}

      {/* Footer Range & Compact Legend */}
      <View style={styles.footerRow}>
        <Text style={styles.rangeText}>
          {heatmap ? `${heatmap.rangeLabel} · ${heatmap.completedDaysCount} done` : '15 weeks'}
        </Text>

        <View style={styles.legendRow}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#E6E9F4' }]} />
            <Text style={styles.legendText}>Missed</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, styles.legendTodayDot]} />
            <Text style={styles.legendText}>Today</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: accent.primary }]} />
            <Text style={styles.legendText}>Done</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E9EDF7',
    borderBottomWidth: 2,
    borderBottomColor: '#E1E6F4',
    overflow: 'hidden',
    shadowColor: '#1E293B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.035,
    shadowRadius: 8,
    elevation: 1.5,
  },
  cardCompleted: {
    borderColor: '#DCE1FC',
    borderBottomColor: '#CFD6FA',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  textContainer: {
    flex: 1,
    marginLeft: 12,
    marginRight: 10,
  },
  title: {
    fontSize: 15.5,
    fontWeight: '700',
    color: '#0F172A',
    letterSpacing: -0.2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 6,
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  metaText: {
    fontSize: 11.5,
    fontWeight: '500',
    color: '#64748B',
  },
  dividerDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#CBD5E1',
  },
  checkButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkButtonCompleted: {
    backgroundColor: '#7C83FD',
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 2,
  },
  heatmapRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  weekdayCol: {
    width: 14,
    height: 122,
    justifyContent: 'space-between',
    paddingVertical: 2,
    marginRight: 4,
  },
  weekdayLetter: {
    fontSize: 9.5,
    fontWeight: '600',
    color: '#94A3B8',
    lineHeight: 14,
    textAlign: 'center',
  },
  svgGridWrap: {
    flex: 1,
    height: 122,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 2,
  },
  rangeText: {
    fontSize: 11.5,
    fontWeight: '500',
    color: '#64748B',
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendDot: {
    width: 9,
    height: 9,
    borderRadius: 2.5,
  },
  legendTodayDot: {
    backgroundColor: '#EEF0FE',
    borderWidth: 1.2,
    borderColor: '#7C83FD',
  },
  legendText: {
    fontSize: 11,
    fontWeight: '500',
    color: '#64748B',
  },
});
