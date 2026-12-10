import React, { useContext } from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Text } from '../common/ThemedText';
import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { HabitWithStatus } from '../../types/habit';
import { BeautifulHabitIcon } from './BeautifulHabitIcon';
import { getCardPresetAppearance, HabitCardSurfaceDecor } from './HabitCardSurface';
import {
  ACCENT_PALETTES,
  CORNER_RADIUS_VALUES,
  useSettingsStore,
} from '../../features/settings/stores/settingsStore';
import { resolveFontStyle } from '../../theme/typography';
import { AppFontContext } from '../common/ThemedText';

interface RoutinrHabitCardProps {
  habit: HabitWithStatus;
  onPress: (habit: HabitWithStatus) => void;
  onToggle: (habitId: string) => void;
}

/**
 * Routinr Signature Habit Card
 * Features tactile stationery surface weave, squircle gradient icon, bold title,
 * streak/target/frequency chips, and circular checkmark toggle.
 */
export const RoutinrHabitCard: React.FC<RoutinrHabitCardProps> = React.memo(({
  habit,
  onPress,
  onToggle,
}) => {
  const showDescriptions = useSettingsStore((s) => s.showDescriptions);
  const cornerRadiusLevel = useSettingsStore((s) => s.cornerRadiusLevel);
  const cardStyle = useSettingsStore((s) => s.cardStyle);
  const appFont = useContext(AppFontContext);
  const accent = ACCENT_PALETTES[useSettingsStore((s) => s.accentColor)];
  const cardRadius = CORNER_RADIUS_VALUES[cornerRadiusLevel] ?? 22;
  const presetSurface = getCardPresetAppearance(cardStyle, accent);

  const completionPercentage = habit.isCompleted
    ? 100
    : Math.round((habit.currentValue / Math.max(habit.targetCount, 1)) * 100);

  const streakText =
    habit.currentStreak > 0 ? `${habit.currentStreak}d streak` : 'No streak';

  const frequencyText =
    habit.frequencyType === 'every_day'
      ? 'Every day'
      : habit.frequencyType === 'weekdays'
        ? 'Weekdays'
        : habit.frequencyType === 'weekends'
          ? 'Weekends'
          : 'Custom';

  return (
    <TouchableOpacity
      style={[
        styles.card,
        presetSurface.container,
        presetSurface.isCompact && styles.cardCompact,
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
        uid={habit.id}
      />

      {/* Left Column: Beautiful Squircle Vector Icon */}
      <BeautifulHabitIcon
        icon={habit.icon}
        title={habit.title}
        size={presetSurface.isCompact ? 42 : 48}
        filled={presetSurface.useFilledIcon}
        halo={presetSurface.iconHalo}
      />

      {/* Middle Column: Title, Optional Description & Subtitle Chips spanning cleanly up to checkButton */}
      <Animated.View style={styles.textContainer} layout={LinearTransition.springify().damping(22).stiffness(280)}>
        <Text style={styles.title} numberOfLines={1}>
          {habit.title}
        </Text>
        {showDescriptions && Boolean(habit.description) && (
          <Animated.Text
            entering={FadeIn.duration(150)}
            exiting={FadeOut.duration(110)}
            style={resolveFontStyle(appFont, styles.descText)}
            numberOfLines={1}
          >
            {habit.description}
          </Animated.Text>
        )}

        {presetSurface.metaMode === 'full' && (
          <View style={styles.metaRow}>
            <View style={styles.metaChip}>
              <Ionicons name="flash-outline" size={13} color="#64748B" />
              <Text style={styles.metaText} numberOfLines={1}>{streakText}</Text>
            </View>

            <View style={styles.dividerLine} />

            <View style={styles.metaChip}>
              <Ionicons name="disc-outline" size={13} color="#64748B" />
              <Text style={styles.metaText} numberOfLines={1}>{completionPercentage}%</Text>
            </View>

            <View style={styles.dividerLine} />

            <View style={styles.metaChip}>
              <Ionicons name="repeat-outline" size={13} color="#64748B" />
              <Text style={styles.metaText} numberOfLines={1}>{frequencyText}</Text>
            </View>
          </View>
        )}

        {presetSurface.metaMode === 'chips' && (
          <View style={styles.chipsRow}>
            <View style={styles.pillChip}>
              <Ionicons name="flash-outline" size={11.5} color="#475569" />
              <Text style={styles.pillChipText} numberOfLines={1}>{streakText}</Text>
            </View>
            <View style={styles.pillChip}>
              <Ionicons name="disc-outline" size={11.5} color="#475569" />
              <Text style={styles.pillChipText} numberOfLines={1}>{completionPercentage}%</Text>
            </View>
            <View style={styles.pillChip}>
              <Ionicons name="repeat-outline" size={11.5} color="#475569" />
              <Text style={styles.pillChipText} numberOfLines={1}>{frequencyText}</Text>
            </View>
          </View>
        )}

        {presetSurface.metaMode === 'schedule_only' && (
          <View style={[styles.metaChip, { marginTop: 4 }]}>
            <Ionicons name="repeat-outline" size={13} color="#64748B" />
            <Text style={styles.metaText} numberOfLines={1}>{frequencyText}</Text>
          </View>
        )}
      </Animated.View>

      {/* Right Column: Circular Checkmark Toggle Button */}
      <TouchableOpacity
        style={[
          styles.checkButton,
          habit.isCompleted && [styles.checkButtonCompleted, { backgroundColor: accent.primary }],
        ]}
        onPress={() => onToggle(habit.id)}
        activeOpacity={0.7}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        {habit.isCompleted && (
          <Ionicons name="checkmark" size={19} color="#FFFFFF" />
        )}
      </TouchableOpacity>
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    paddingHorizontal: 14,
    paddingVertical: 14,
    marginBottom: 12,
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
  cardCompact: {
    paddingVertical: 11,
  },
  haloWrap: {
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 4,
  },
  textContainer: {
    flex: 1,
    marginLeft: 14,
    marginRight: 12,
    justifyContent: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    letterSpacing: -0.2,
  },
  descText: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 5,
    paddingRight: 4,
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexShrink: 1,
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
  chipsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 5,
    marginTop: 5,
  },
  pillChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3.5,
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 11,
    backgroundColor: '#F4F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  pillChipText: {
    fontSize: 11.5,
    fontWeight: '500',
    color: '#475569',
  },
  checkButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkButtonCompleted: {
    backgroundColor: '#7C83FD', // Vibrant Periwinkle Lavender matching screenshot 2
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 2,
  },
});

