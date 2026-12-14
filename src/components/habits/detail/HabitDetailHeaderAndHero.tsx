import React from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import Animated, {
  Extrapolation,
  SharedValue,
  interpolate,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';
import { Text } from '../../common/ThemedText';
import { CardPatternBackdrop } from '../../home/CardPatternBackdrop';
import { Habit } from '../../../types/habit';
import { formatMinutesCompact } from '../../../features/habits/constants/habitCreationData';

interface HeaderProps {
  title: string;
  scrollY: SharedValue<number>;
  topInset: number;
  accentTint: string;
  onBack: () => void;
  onEdit: () => void;
  onOpenOptions: () => void;
}

/**
 * Sticky Morphing Top Bar: hides title over hero, fades title cleanly into place when scrolled.
 */
export const HabitDetailStickyHeader: React.FC<HeaderProps> = React.memo(
  ({ title, scrollY, topInset, accentTint, onBack, onEdit, onOpenOptions }) => {
    const titleStyle = useAnimatedStyle(() => ({
      opacity: interpolate(scrollY.value, [70, 125], [0, 1], Extrapolation.CLAMP),
      transform: [
        {
          translateY: interpolate(scrollY.value, [70, 125], [6, 0], Extrapolation.CLAMP),
        },
      ],
    }));

    return (
      <View style={[styles.headerBar, { paddingTop: Math.max(topInset, 12) + 4 }]}>
        <Pressable
          onPress={onBack}
          hitSlop={10}
          style={({ pressed }) => [styles.circleBtn, pressed && { opacity: 0.72 }]}
        >
          <Ionicons name="chevron-back" size={20} color="#0F172A" />
        </Pressable>

        <Animated.View style={[styles.stickyTitleWrap, titleStyle]}>
          <Text style={styles.stickyTitle} numberOfLines={1}>
            {title}
          </Text>
        </Animated.View>

        <View style={styles.rightActions}>
          <Pressable
            onPress={onEdit}
            hitSlop={10}
            style={({ pressed }) => [
              styles.squareBtn,
              { backgroundColor: accentTint },
              pressed && { opacity: 0.72 },
            ]}
          >
            <Ionicons name="pencil-outline" size={18} color="#334155" />
          </Pressable>
          <Pressable
            onPress={onOpenOptions}
            hitSlop={10}
            style={({ pressed }) => [
              styles.squareBtn,
              { backgroundColor: accentTint },
              pressed && { opacity: 0.72 },
            ]}
          >
            <Ionicons name="ellipsis-horizontal" size={18} color="#334155" />
          </Pressable>
        </View>
      </View>
    );
  }
);

interface HeroProps {
  habit: Habit;
  currentStreak: number;
  daysDone: number;
  bestStreak: number;
  accentPrimary: string;
}

/**
 * Centered Emblem Hero + 3 Streak/Completion KPI Tiles (Screenshot 1).
 */
export const HabitDetailHeroSection: React.FC<HeroProps> = React.memo(
  ({ habit, currentStreak, daysDone, bestStreak, accentPrimary }) => {
    const freqText =
      habit.frequencyType === 'every_day'
        ? 'Every day'
        : habit.frequencyType === 'weekdays'
          ? 'Weekdays'
          : habit.frequencyType === 'weekends'
            ? 'Weekends'
            : `${habit.frequencyDays.length} days/wk`;

    const targetLabel =
      habit.unit === 'min'
        ? `At least ${formatMinutesCompact(habit.targetCount)}`
        : habit.unit === 'day'
          ? 'Daily check-in'
          : `At least ${habit.targetCount} ${habit.unit}`;

    const timeLabel =
      habit.timeOfDay.charAt(0).toUpperCase() + habit.timeOfDay.slice(1);

    return (
      <View style={styles.heroWrap}>
        {/* Halo Ring Emblem */}
        <View style={[styles.outerRing, { borderColor: `${accentPrimary}25` }]}>
          <View style={[styles.innerBadge, { backgroundColor: accentPrimary }]}>
            <Ionicons
              name={(habit.icon || 'book-outline') as any}
              size={30}
              color="#FFFFFF"
            />
          </View>
        </View>

        <Text style={styles.heroTitle}>{habit.title}</Text>
        <Text style={styles.heroSub}>{`${targetLabel} · ${freqText}`}</Text>

        <View style={styles.metaChipRow}>
          <View style={styles.metaChip}>
            <Ionicons name="cellular-outline" size={14} color="#475569" />
            <Text style={styles.metaChipTxt}>Medium</Text>
          </View>
          <View style={styles.metaChip}>
            <Ionicons name="time-outline" size={14} color="#475569" />
            <Text style={styles.metaChipTxt}>{timeLabel}</Text>
          </View>
        </View>

        {/* 3 KPI Tiles */}
        <View style={styles.kpiRow}>
          {/* Day streak */}
          <View style={styles.kpiCard}>
            <CardPatternBackdrop />
            <View style={styles.flameDropWrap}>
              <Ionicons name="flame" size={38} color="#EA580C" />
              <Text style={styles.flameNum}>{currentStreak}</Text>
            </View>
            <Text style={styles.kpiLabel}>Day streak</Text>
          </View>

          {/* Days done */}
          <View style={styles.kpiCard}>
            <CardPatternBackdrop />
            <View style={styles.calMini}>
              <View style={[styles.calMiniTop, { backgroundColor: accentPrimary }]} />
              <View style={styles.calMiniBody}>
                <Text style={styles.calMiniNum}>{daysDone}</Text>
              </View>
            </View>
            <Text style={styles.kpiLabel}>Days done</Text>
          </View>

          {/* Best streak */}
          <View style={styles.kpiCard}>
            <CardPatternBackdrop />
            <View style={styles.wreathWrap}>
              <Svg width={52} height={40} viewBox="0 0 52 40">
                <Path
                  d="M 14 33 C 6 27, 6 12, 16 6"
                  fill="none"
                  stroke="#D97706"
                  strokeWidth={3}
                  strokeLinecap="round"
                />
                <Path
                  d="M 38 33 C 46 27, 46 12, 36 6"
                  fill="none"
                  stroke="#D97706"
                  strokeWidth={3}
                  strokeLinecap="round"
                />
              </Svg>
              <Text style={styles.wreathNum}>{bestStreak}</Text>
            </View>
            <Text style={styles.kpiLabel}>Best streak</Text>
          </View>
        </View>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 10,
    backgroundColor: '#F3F4F8',
    zIndex: 20,
  },
  circleBtn: {
    width: 38,
    height: 38,
    borderRadius: 14,
    backgroundColor: '#EAECEF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stickyTitleWrap: { flex: 1, paddingHorizontal: 10 },
  stickyTitle: { fontSize: 16.5, fontWeight: '700', color: '#0F172A' },
  rightActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  squareBtn: {
    width: 38,
    height: 38,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroWrap: { alignItems: 'center', paddingTop: 10, paddingBottom: 18 },
  outerRing: {
    width: 82,
    height: 82,
    borderRadius: 41,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  innerBadge: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitle: { fontSize: 22, fontWeight: '800', color: '#0F172A', textAlign: 'center' },
  heroSub: { fontSize: 14, color: '#475569', marginTop: 4 },
  metaChipRow: { flexDirection: 'row', alignItems: 'center', gap: 18, marginTop: 12 },
  metaChip: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaChipTxt: { fontSize: 13.5, fontWeight: '600', color: '#0F172A' },
  kpiRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 22,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#EAECEF',
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  flameDropWrap: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center' },
  flameNum: { position: 'absolute', bottom: 6, fontSize: 13.5, fontWeight: '800', color: '#FFFFFF' },
  calMini: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
    alignItems: 'center',
  },
  calMiniTop: { width: '100%', height: 10 },
  calMiniBody: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  calMiniNum: { fontSize: 15, fontWeight: '800', color: '#0F172A' },
  wreathWrap: { width: 52, height: 40, alignItems: 'center', justifyContent: 'center' },
  wreathNum: { position: 'absolute', fontSize: 16, fontWeight: '800', color: '#0F172A' },
  kpiLabel: { fontSize: 12.5, fontWeight: '600', color: '#475569', marginTop: 8 },
});
