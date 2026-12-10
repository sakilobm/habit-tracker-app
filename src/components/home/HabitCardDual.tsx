import React, { useMemo } from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Text } from '../common/ThemedText';
import { Ionicons } from '@expo/vector-icons';
import { HabitWithStatus } from '../../types/habit';
import { BeautifulHabitIcon } from './BeautifulHabitIcon';
import { getCardPresetAppearance, HabitCardSurfaceDecor } from './HabitCardSurface';
import { format, addDays } from 'date-fns';
import {
  ACCENT_PALETTES,
  CORNER_RADIUS_VALUES,
  useSettingsStore,
} from '../../features/settings/stores/settingsStore';

interface HabitCardDualProps {
  habit: HabitWithStatus;
  onPress: (habit: HabitWithStatus) => void;
  onToggle: (habitId: string) => void;
}

interface DayWindowEntry {
  dayName: string;
  dayNum: string;
  dateStr: string;
  isPast: boolean;
  isToday: boolean;
}

let cachedDateKey = '';
let cachedWeekWindow: DayWindowEntry[] = [];

/** Cached 7-day rolling window centered on today to avoid per-card date-fns churn */
function getRollingWeekWindow(): DayWindowEntry[] {
  const now = new Date();
  const todayKey = format(now, 'yyyy-MM-dd');
  if (cachedDateKey === todayKey && cachedWeekWindow.length === 7) {
    return cachedWeekWindow;
  }
  cachedDateKey = todayKey;
  cachedWeekWindow = [-3, -2, -1, 0, 1, 2, 3].map((offset) => {
    const day = addDays(now, offset);
    return {
      dayName: format(day, 'EEE'),
      dayNum: format(day, 'd'),
      dateStr: format(day, 'yyyy-MM-dd'),
      isPast: offset < 0,
      isToday: offset === 0,
    };
  });
  return cachedWeekWindow;
}

/**
 * Weekly Expanded Habit Card
 * Displays tactile diagonal texture, squircle vector icon, streak/target/frequency chips,
 * and a fast 7-day mini calendar row with distinct past/today/completed pill states.
 */
export const HabitCardDual: React.FC<HabitCardDualProps> = React.memo(({ habit, onPress, onToggle }) => {
  const cardStyle = useSettingsStore((s) => s.cardStyle);
  const cornerRadiusLevel = useSettingsStore((s) => s.cornerRadiusLevel);
  const accent = ACCENT_PALETTES[useSettingsStore((s) => s.accentColor)];
  const cardRadius = CORNER_RADIUS_VALUES[cornerRadiusLevel] ?? 24;
  const presetSurface = getCardPresetAppearance(cardStyle, accent);

  const completionPercentage = habit.isCompleted
    ? 100
    : Math.round((habit.currentValue / Math.max(habit.targetCount, 1)) * 100);

  const streakText =
    habit.currentStreak > 0 ? `${habit.currentStreak}d streak` : '0d streak';

  const weekDays = useMemo(() => getRollingWeekWindow(), []);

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
        uid={`dual_${habit.id}`}
      />

      {/* Top Header Row: Icon, Title & Subtitle Chips */}
      <View style={styles.topRow}>
        <BeautifulHabitIcon
          icon={habit.icon}
          title={habit.title}
          size={presetSurface.isCompact ? 42 : 46}
          filled={presetSurface.useFilledIcon}
          halo={presetSurface.iconHalo}
        />

        <View style={styles.textContainer}>
          <Text style={styles.title} numberOfLines={1}>
            {habit.title}
          </Text>

          <View style={styles.metaRow}>
            <View style={styles.metaChip}>
              <Ionicons name="flash-outline" size={13} color="#64748B" />
              <Text style={styles.metaText}>{streakText}</Text>
            </View>

            <View style={styles.dividerLine} />

            <View style={styles.metaChip}>
              <Ionicons name="disc-outline" size={13} color="#64748B" />
              <Text style={styles.metaText}>{completionPercentage}%</Text>
            </View>

            <View style={styles.dividerLine} />

            <View style={styles.metaChip}>
              <Ionicons name="repeat-outline" size={13} color="#64748B" />
              <Text style={styles.metaText}>Every day</Text>
            </View>
          </View>
        </View>
      </View>

      {/* 7-Day Mini Calendar Row */}
      <View style={styles.weekRow}>
        {weekDays.map((d) => {
          const isCompletedDay = habit.isCompleted && d.isToday;
          return (
            <View key={d.dateStr} style={styles.dayCol}>
              <Text style={[styles.dayNameText, d.isToday && styles.dayNameToday]}>{d.dayName}</Text>
              <TouchableOpacity
                style={[
                  styles.dayPill,
                  d.isPast && styles.dayPillPast,
                  d.isToday && !isCompletedDay && [styles.dayPillToday, { borderColor: accent.primary, backgroundColor: accent.tint }],
                  isCompletedDay && [styles.dayPillCompleted, { backgroundColor: accent.primary, shadowColor: accent.primary }],
                ]}
                onPress={() => {
                  if (d.isToday) {
                    onToggle(habit.id);
                  }
                }}
                activeOpacity={0.7}
              >
                {isCompletedDay ? (
                  <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                ) : (
                  <Text
                    style={[
                      styles.dayNumText,
                      d.isPast && styles.dayNumTextPast,
                      d.isToday && styles.dayNumTextToday,
                    ]}
                  >
                    {d.dayNum}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          );
        })}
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
    marginLeft: 14,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    letterSpacing: -0.2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
    gap: 8,
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  metaText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#64748B',
  },
  dividerLine: {
    width: 1,
    height: 11,
    backgroundColor: '#E2E8F0',
  },
  weekRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 2,
  },
  dayCol: {
    alignItems: 'center',
    flex: 1,
  },
  dayNameText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
    marginBottom: 6,
  },
  dayNameToday: {
    color: '#4F46E5',
    fontWeight: '700',
  },
  dayPill: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: '#ECEFFD',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayPillPast: {
    backgroundColor: '#F3F4F8',
  },
  dayPillToday: {
    borderWidth: 1.2,
    borderColor: '#A5B4FC',
    backgroundColor: '#E8ECFE',
  },
  dayPillCompleted: {
    backgroundColor: '#7C83FD',
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 2,
  },
  dayNumText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6366F1',
  },
  dayNumTextPast: {
    color: '#94A3B8',
  },
  dayNumTextToday: {
    fontWeight: '800',
    color: '#4F46E5',
  },
});
