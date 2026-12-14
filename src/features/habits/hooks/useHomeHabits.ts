import { useEffect, useMemo, useCallback, useRef } from 'react';
import { useRouter } from 'expo-router';
import {
  useSharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { format, startOfWeek, addDays, subWeeks } from 'date-fns';
import { useHabitStore } from '../stores/habitStore';
import { sortHabitsByOrder, useSettingsStore } from '../../settings/stores/settingsStore';
import { habitRepository } from '../../../services/db/habitRepository';
import { HabitLayoutMode, HabitWithStatus } from '../../../types/habit';

export interface HabitHeatmapData {
  donePath: string;
  missedPath: string;
  todayPath: string;
  futurePath: string;
  completedDaysCount: number;
  rangeLabel: string;
}

const HEATMAP_WEEKS = 15;
const CELL_SIZE = 16;
const CELL_GAP = 4;
const CELL_RADIUS = 4;

const MODE_TO_INDEX: Record<HabitLayoutMode, number> = {
  list: 0,
  dual: 1,
  grid: 2,
};

function roundedRectSubpath(x: number, y: number, w: number, h: number, r: number): string {
  return `M${x + r},${y}h${w - 2 * r}a${r},${r} 0 0 1 ${r},${r}v${h - 2 * r}a${r},${r} 0 0 1 -${r},${r}h-${w - 2 * r}a${r},${r} 0 0 1 -${r},-${r}v-${h - 2 * r}a${r},${r} 0 0 1 ${r},-${r}z`;
}

/**
 * Headless Hook: Home Screen Habit Management & 120 FPS In-Place Cross-Fade Layout Switcher
 * Keeps List, Dual, and Heatmap panels pre-mounted and drives instant in-place opacity/scale
 * cross-fades, viewport height morphing, and 15-week heatmap caching completely on the UI thread.
 */
export function useHomeHabits() {
  const router = useRouter();
  const {
    isInitialized,
    initialize,
    habits,
    layoutMode,
    selectedDate,
    activeHabitForSheet,
    setLayoutMode,
    setSelectedDate,
    toggleHabitStatus,
    closeHabitSheet,
  } = useHabitStore();

  const habitOrder = useSettingsStore((s) => s.habitOrder);
  const scrollY = useSharedValue(0);
  const initialIdx = MODE_TO_INDEX[layoutMode];
  const activeTabIdx = useSharedValue(initialIdx);
  const activeTabIdxRef = useRef(initialIdx);
  const p0Opacity = useSharedValue(initialIdx === 0 ? 1 : 0);
  const p1Opacity = useSharedValue(initialIdx === 1 ? 1 : 0);
  const p2Opacity = useSharedValue(initialIdx === 2 ? 1 : 0);
  const p0Scale = useSharedValue(initialIdx === 0 ? 1 : 0.985);
  const p1Scale = useSharedValue(initialIdx === 1 ? 1 : 0.985);
  const p2Scale = useSharedValue(initialIdx === 2 ? 1 : 0.985);
  const heightsRef = useRef<[number, number, number]>([420, 760, 1080]);
  const viewportHeight = useSharedValue(420);
  const hasMeasured = useRef<[boolean, boolean, boolean]>([false, false, false]);
  const syncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const animatePanelsTo = useCallback(
    (idx: number) => {
      const inTiming = { duration: 155, easing: Easing.out(Easing.cubic) };
      const outTiming = { duration: 95, easing: Easing.out(Easing.quad) };

      p0Opacity.value = withTiming(idx === 0 ? 1 : 0, idx === 0 ? inTiming : outTiming);
      p1Opacity.value = withTiming(idx === 1 ? 1 : 0, idx === 1 ? inTiming : outTiming);
      p2Opacity.value = withTiming(idx === 2 ? 1 : 0, idx === 2 ? inTiming : outTiming);

      p0Scale.value = idx === 0 ? withTiming(1, inTiming) : withTiming(0.985, outTiming);
      p1Scale.value = idx === 1 ? withTiming(1, inTiming) : withTiming(0.985, outTiming);
      p2Scale.value = idx === 2 ? withTiming(1, inTiming) : withTiming(0.985, outTiming);

      viewportHeight.value = withTiming(heightsRef.current[idx], {
        duration: 165,
        easing: Easing.out(Easing.cubic),
      });
    },
    [p0Opacity, p1Opacity, p2Opacity, p0Scale, p1Scale, p2Scale, viewportHeight]
  );

  useEffect(() => {
    initialize();
  }, [initialize]);

  // Keep SharedValues synced if layoutMode changes externally
  useEffect(() => {
    const idx = MODE_TO_INDEX[layoutMode];
    if (activeTabIdxRef.current !== idx) {
      activeTabIdxRef.current = idx;
      activeTabIdx.value = idx;
      animatePanelsTo(idx);
    }
  }, [layoutMode, activeTabIdx, animatePanelsTo]);

  const handleScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  const handleToggleHabit = useCallback(
    (habitId: string) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      toggleHabitStatus(habitId);
    },
    [toggleHabitStatus]
  );

  const handleSelectLayout = useCallback(
    (mode: HabitLayoutMode) => {
      const idx = MODE_TO_INDEX[mode];
      if (activeTabIdxRef.current === idx) return;

      // Instant UI-thread in-place cross-fade + height morph (0 React re-renders during animation)
      activeTabIdxRef.current = idx;
      activeTabIdx.value = idx;
      animatePanelsTo(idx);
      void Haptics.selectionAsync();

      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
      syncTimerRef.current = setTimeout(() => {
        setLayoutMode(mode);
      }, 175);
    },
    [activeTabIdx, animatePanelsTo, setLayoutMode]
  );

  const onPanelLayout = useCallback(
    (idx: 0 | 1 | 2, measuredHeight: number) => {
      if (measuredHeight <= 0) return;
      const exactHeight = Math.ceil(measuredHeight);
      heightsRef.current[idx] = exactHeight;

      if (activeTabIdxRef.current === idx) {
        if (!hasMeasured.current[idx]) {
          hasMeasured.current[idx] = true;
          viewportHeight.value = exactHeight;
        } else {
          viewportHeight.value = withTiming(exactHeight, { duration: 140 });
        }
      } else {
        hasMeasured.current[idx] = true;
      }
    },
    [viewportHeight]
  );

  const viewportAnimStyle = useAnimatedStyle(() => ({
    height: viewportHeight.value,
  }));

  const panel0Style = useAnimatedStyle(() => ({
    opacity: p0Opacity.value,
    transform: [{ scale: p0Scale.value }],
    zIndex: activeTabIdx.value === 0 ? 2 : 0,
  }));

  const panel1Style = useAnimatedStyle(() => ({
    opacity: p1Opacity.value,
    transform: [{ scale: p1Scale.value }],
    zIndex: activeTabIdx.value === 1 ? 2 : 0,
  }));

  const panel2Style = useAnimatedStyle(() => ({
    opacity: p2Opacity.value,
    transform: [{ scale: p2Scale.value }],
    zIndex: activeTabIdx.value === 2 ? 2 : 0,
  }));

  const handleOpenSheet = useCallback(
    (habit: HabitWithStatus) => {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      router.push(`/habits/${habit.id}` as any);
    },
    [router]
  );

  // Dynamic calculations for Hemicycle Arc and Streak Cards
  const { completedCount, totalCount, completionPercentage, streakDays, streakTarget, streakPercentage, weekAverage } = useMemo(() => {
    const total = habits.length;
    const completed = habits.filter((h) => h.isCompleted).length;
    const percentage = total > 0 ? (completed / total) * 100 : 0;
    const maxStreak = habits.reduce((max, h) => Math.max(max, h.currentStreak), 0);
    const target = 3;
    const sPct = Math.min(100, (maxStreak / target) * 100);
    const avg = total > 0 ? Math.round((completed / total) * 100) : 0;

    return {
      completedCount: completed,
      totalCount: total,
      completionPercentage: percentage,
      streakDays: maxStreak,
      streakTarget: target,
      streakPercentage: sPct,
      weekAverage: avg,
    };
  }, [habits]);

  // Pre-compute 15-week contribution heatmap paths across all habits in 1 single SQLite query
  const heatmapByHabit = useMemo(() => {
    const map: Record<string, HabitHeatmapData> = {};
    if (!isInitialized || habits.length === 0) return map;

    const today = new Date();
    const todayStr = format(today, 'yyyy-MM-dd');
    const currentWeekMonday = startOfWeek(today, { weekStartsOn: 1 });
    const startMonday = subWeeks(currentWeekMonday, HEATMAP_WEEKS - 1);
    const endSunday = addDays(currentWeekMonday, 6);

    const startStr = format(startMonday, 'yyyy-MM-dd');
    const endStr = format(endSunday, 'yyyy-MM-dd');
    const rangeLabel = `${format(startMonday, 'MMM d')} – ${format(today, 'MMM d')}`;

    const allLogs = habitRepository.getLogsBetween(startStr, endStr);
    const completedByHabit = new Map<string, Set<string>>();

    for (const log of allLogs) {
      if (log.status === 'completed') {
        let set = completedByHabit.get(log.habitId);
        if (!set) {
          set = new Set<string>();
          completedByHabit.set(log.habitId, set);
        }
        set.add(log.date);
      }
    }

    const gridDates: { dateStr: string; x: number; y: number; isFuture: boolean; isToday: boolean }[] = [];
    const stride = CELL_SIZE + CELL_GAP;
    for (let col = 0; col < HEATMAP_WEEKS; col++) {
      for (let row = 0; row < 7; row++) {
        const d = addDays(startMonday, col * 7 + row);
        const dateStr = format(d, 'yyyy-MM-dd');
        gridDates.push({
          dateStr,
          x: col * stride,
          y: row * stride,
          isFuture: dateStr > todayStr,
          isToday: dateStr === todayStr,
        });
      }
    }

    for (const habit of habits) {
      const doneSet = completedByHabit.get(habit.id);
      let donePath = '';
      let missedPath = '';
      let todayPath = '';
      let futurePath = '';
      let completedDaysCount = 0;

      for (const cell of gridDates) {
        const isDone =
          (cell.dateStr === selectedDate && habit.isCompleted) ||
          Boolean(doneSet?.has(cell.dateStr));
        const sub = roundedRectSubpath(cell.x, cell.y, CELL_SIZE, CELL_SIZE, CELL_RADIUS);

        if (isDone) {
          donePath += sub;
          completedDaysCount++;
        } else if (cell.isFuture) {
          futurePath += sub;
        } else if (cell.isToday) {
          todayPath += sub;
        } else {
          missedPath += sub;
        }
      }

      map[habit.id] = {
        donePath,
        missedPath,
        todayPath,
        futurePath,
        completedDaysCount,
        rangeLabel,
      };
    }

    return map;
  }, [habits, selectedDate, isInitialized]);

  const orderedHabits = useMemo(
    () => sortHabitsByOrder(habits, habitOrder),
    [habits, habitOrder]
  );

  return {
    isInitialized,
    habits: orderedHabits,
    layoutMode,
    selectedDate,
    activeHabitForSheet,
    scrollY,
    viewportAnimStyle,
    panel0Style,
    panel1Style,
    panel2Style,
    completedCount,
    totalCount,
    completionPercentage,
    streakDays,
    streakTarget,
    streakPercentage,
    weekAverage,
    heatmapByHabit,
    onPanelLayout,
    handleScroll,
    handleToggleHabit,
    handleSelectLayout,
    handleOpenSheet,
    handleCloseSheet: closeHabitSheet,
    setSelectedDate,
  };
}
