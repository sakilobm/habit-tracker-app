import { useState, useMemo, useCallback, startTransition } from 'react';
import { Share } from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import {
  addDays,
  addMonths,
  addWeeks,
  addYears,
  differenceInCalendarDays,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  endOfYear,
  format,
  getISODay,
  isAfter,
  isSameDay,
  isSameMonth,
  parseISO,
  startOfDay,
  startOfMonth,
  startOfWeek,
  startOfYear,
  subDays,
} from 'date-fns';
import { useHabitStore } from '../stores/habitStore';
import { useSettingsStore } from '../../settings/stores/settingsStore';
import { habitRepository } from '../../../services/db/habitRepository';
import { Habit, HabitLog } from '../../../types/habit';
import {
  HabitReminderConfig,
  isSameReminderTime,
} from '../constants/habitCreationData';

function safeParseHabitReminders(jsonStr?: string): HabitReminderConfig[] {
  if (!jsonStr) return [];
  try {
    const parsed = JSON.parse(jsonStr);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export type DetailCalendarPeriod = 'W' | 'M' | 'Y';

export interface DetailCalendarCell {
  dateStr: string;
  dayNumber: number;
  dayLetter?: string;
  isInMonth: boolean;
  isCompleted: boolean;
  isToday: boolean;
  isFuture: boolean;
}

export interface DetailNoteItem {
  id: string;
  dateStr: string;
  dateLabel: string;
  title: string;
  body: string;
}

function isDueOnDate(habit: Habit, date: Date): boolean {
  const isoDay = getISODay(date);
  switch (habit.frequencyType) {
    case 'weekdays':
      return isoDay >= 1 && isoDay <= 5;
    case 'weekends':
      return isoDay === 6 || isoDay === 7;
    case 'custom':
      return habit.frequencyDays.includes(isoDay);
    default:
      return true;
  }
}

function formatMetricValue(val: number, unit: string): string {
  const u = (unit || '').trim().toLowerCase();
  const clean = Math.round(val);
  if (u === 'min' || u === 'mins' || u === 'minute' || u === 'minutes') {
    if (clean < 60) return `${clean} min`;
    const h = Math.floor(clean / 60);
    const m = clean % 60;
    return m === 0 ? `${h}h` : `${h}h ${m}m`;
  }
  return `${clean} ${unit || 'times'}`;
}

/**
 * Headless Hook: Individual Habit Detail, Analytics, Calendar (W/M/Y), Challenge & Options
 */
export function useHabitDetail(habitId: string) {
  const router = useRouter();
  const habits = useHabitStore((s) => s.habits);
  const toggleHabitDate = useHabitStore((s) => s.toggleHabitDate);
  const archiveHabit = useHabitStore((s) => s.archiveHabit);
  const deleteHabit = useHabitStore((s) => s.deleteHabit);
  const updateHabit = useHabitStore((s) => s.updateHabit);
  const loadHabits = useHabitStore((s) => s.loadHabits);
  const habitChallenges = useSettingsStore((s) => s.habitChallenges);

  const [calPeriod, setCalPeriod] = useState<DetailCalendarPeriod>('M');
  const [calOffset, setCalOffset] = useState(0);
  const [statRangeDays, setStatRangeDays] = useState<14 | 30 | 90>(30);
  const [optionsVisible, setOptionsVisible] = useState(false);
  const [noteModalVisible, setNoteModalVisible] = useState(false);
  const [activityModalVisible, setActivityModalVisible] = useState(false);
  const [remindersModalVisible, setRemindersModalVisible] = useState(false);
  const [addReminderModalVisible, setAddReminderModalVisible] = useState(false);

  const habit = useMemo<Habit | null>(() => {
    const active = habits.find((h) => h.id === habitId);
    if (active) return active;
    const all = habitRepository.getAllHabits();
    return all.find((h) => h.id === habitId) || null;
  }, [habits, habitId]);

  const rawLogs = useMemo<HabitLog[]>(() => {
    if (!habitId) return [];
    return habitRepository.getHabitLogs(habitId);
  }, [habitId, habits]);

  const analytics = useMemo(() => {
    const today = startOfDay(new Date());
    const logByDate = new Map<string, HabitLog>();
    const completedDateSet = new Set<string>();

    rawLogs.forEach((l) => {
      logByDate.set(l.date, l);
      if (l.status === 'completed') completedDateSet.add(l.date);
    });

    // 1. Streak tiles (lookback up to 180 days)
    let currentStreak = 0;
    if (habit) {
      for (let i = 0; i < 180; i++) {
        const d = subDays(today, i);
        const dStr = format(d, 'yyyy-MM-dd');
        if (!isDueOnDate(habit, d)) continue;
        if (completedDateSet.has(dStr)) {
          currentStreak++;
        } else if (i === 0) {
          continue;
        } else {
          break;
        }
      }
    }

    const daysDone = completedDateSet.size;
    let bestStreak = currentStreak;
    let running = 0;
    const sortedAscDates = Array.from(completedDateSet).sort();
    for (let i = 0; i < sortedAscDates.length; i++) {
      if (i === 0) {
        running = 1;
      } else {
        const diff = differenceInCalendarDays(
          parseISO(sortedAscDates[i]),
          parseISO(sortedAscDates[i - 1])
        );
        running = diff === 1 ? running + 1 : 1;
      }
      if (running > bestStreak) bestStreak = running;
    }

    // 2. W / M / Y Calendar Data
    let calTitle = '';
    let weekCells: DetailCalendarCell[] = [];
    let monthCells: DetailCalendarCell[] = [];
    let yearWeeks: { dateStr: string; completed: boolean; monthIdx: number }[][] = [];
    let yearMonthMarkers: { label: string; weekIndex: number }[] = [];

    if (calPeriod === 'W') {
      const anchor = addWeeks(today, calOffset);
      const start = startOfWeek(anchor, { weekStartsOn: 1 });
      const end = endOfWeek(anchor, { weekStartsOn: 1 });
      calTitle = `${format(start, 'MMM d')} – ${format(end, "MMM d ''yy")}`;
      weekCells = eachDayOfInterval({ start, end }).map((d) => {
        const dStr = format(d, 'yyyy-MM-dd');
        return {
          dateStr: dStr,
          dayNumber: d.getDate(),
          dayLetter: format(d, 'EEE'),
          isInMonth: true,
          isCompleted: completedDateSet.has(dStr),
          isToday: isSameDay(d, today),
          isFuture: isAfter(d, today),
        };
      });
    } else if (calPeriod === 'M') {
      const anchor = addMonths(today, calOffset);
      calTitle = calOffset === 0 ? 'This month' : format(anchor, 'MMMM yyyy');
      const mStart = startOfMonth(anchor);
      const mEnd = endOfMonth(anchor);
      const gridStart = startOfWeek(mStart, { weekStartsOn: 1 });
      const gridEnd = endOfWeek(mEnd, { weekStartsOn: 1 });
      monthCells = eachDayOfInterval({ start: gridStart, end: gridEnd }).map((d) => {
        const dStr = format(d, 'yyyy-MM-dd');
        return {
          dateStr: dStr,
          dayNumber: d.getDate(),
          isInMonth: isSameMonth(d, anchor),
          isCompleted: completedDateSet.has(dStr),
          isToday: isSameDay(d, today),
          isFuture: isAfter(d, today),
        };
      });
    } else {
      const anchor = addYears(today, calOffset);
      calTitle = format(anchor, 'yyyy');
      const yStart = startOfYear(anchor);
      const yEnd = endOfYear(anchor);
      const gridStart = startOfWeek(yStart, { weekStartsOn: 1 });
      const gridEnd = endOfWeek(yEnd, { weekStartsOn: 1 });
      const allDays = eachDayOfInterval({ start: gridStart, end: gridEnd });
      let lastMonthMarked = -1;
      for (let w = 0; w < allDays.length; w += 7) {
        const col = allDays.slice(w, w + 7).map((d) => {
          const dStr = format(d, 'yyyy-MM-dd');
          return {
            dateStr: dStr,
            completed: isSameDay(d, anchor) || d.getFullYear() === anchor.getFullYear()
              ? completedDateSet.has(dStr)
              : false,
            monthIdx: d.getFullYear() === anchor.getFullYear() ? d.getMonth() : -1,
          };
        });
        const firstInYear = col.find((c) => c.monthIdx >= 0);
        if (firstInYear && firstInYear.monthIdx !== lastMonthMarked) {
          lastMonthMarked = firstInYear.monthIdx;
          yearMonthMarkers.push({
            label: format(new Date(anchor.getFullYear(), firstInYear.monthIdx, 1), 'MMM'),
            weekIndex: yearWeeks.length,
          });
        }
        yearWeeks.push(col);
      }
    }

    // 3. Linked Challenge Card
    const matchedChallenge =
      habitChallenges.find((c) => c.status !== 'ended' && c.habitIds.includes(habitId)) || null;

    let challengeCard = null;
    if (matchedChallenge) {
      const cLength = matchedChallenge.lengthDays > 0 ? matchedChallenge.lengthDays : 21;
      const cStart = matchedChallenge.createdAt ? startOfDay(parseISO(matchedChallenge.createdAt)) : today;
      const elapsedDay = Math.max(1, Math.min(cLength, differenceInCalendarDays(today, cStart) + 1));
      const doneSet = new Set(matchedChallenge.completedDates || []);
      let cDone = 0;
      let cStreak = 0;
      const cells = Array.from({ length: cLength }, (_, idx) => {
        const d = addDays(cStart, idx);
        const dStr = format(d, 'yyyy-MM-dd');
        const isDone = doneSet.has(dStr) || completedDateSet.has(dStr);
        const isTodayCell = isSameDay(d, today);
        const isFut = isAfter(d, today);
        if (isDone) {
          cDone++;
          cStreak++;
        } else if (!isFut && !isTodayCell) {
          cStreak = 0;
        }
        return {
          dayNum: idx + 1,
          dateStr: dStr,
          weekdayLetter: format(d, 'EEEEE'),
          status: isDone
            ? ('done' as const)
            : isTodayCell
              ? ('today' as const)
              : isFut
                ? ('future' as const)
                : ('missed' as const),
        };
      });
      const elapsedForTrack = Math.max(1, elapsedDay - 1);
      const onTrackPct = Math.round((cDone / Math.max(1, elapsedForTrack)) * 100);
      challengeCard = {
        challenge: matchedChallenge,
        dayOfTotal: `Day ${elapsedDay} of ${cLength}`,
        daysLeftLabel: `${Math.max(0, cLength - elapsedDay + 1)} days left`,
        progressRatio: Math.min(1, elapsedDay / cLength),
        dayStreak: cStreak,
        daysDoneLabel: `${cDone}/${Math.max(1, elapsedForTrack)}`,
        onTrackPct: Math.min(100, onTrackPct),
        cells,
      };
    }

    // 4. Insights: 30d Consistency + 6-Week Momentum + Goal Avg + Weekday Pattern
    const last30Days = eachDayOfInterval({ start: subDays(today, 29), end: today });
    let due30 = 0;
    let done30 = 0;
    let totalValue30 = 0;
    const weekdayDone = [0, 0, 0, 0, 0, 0, 0];
    const weekdayDue = [0, 0, 0, 0, 0, 0, 0];

    last30Days.forEach((d) => {
      const dStr = format(d, 'yyyy-MM-dd');
      const wd = getISODay(d) - 1;
      const due = habit ? isDueOnDate(habit, d) : true;
      if (due) {
        due30++;
        weekdayDue[wd]++;
      }
      const log = logByDate.get(dStr);
      if (log?.status === 'completed') {
        done30++;
        weekdayDone[wd]++;
        totalValue30 += Math.max(log.value || 0, habit?.targetCount || 1);
      }
    });

    const consistencyPct = due30 > 0 ? Math.round((done30 / due30) * 100) : 0;
    const consistencyTier =
      consistencyPct >= 90
        ? 'Elite'
        : consistencyPct >= 70
          ? 'Strong'
          : consistencyPct >= 35
            ? 'Steady'
            : 'Building';

    const goalTarget = Math.max(1, habit?.targetCount || 1);
    const goalUnit = habit?.unit || 'min';
    const avgLoggedVal = done30 > 0 ? totalValue30 / done30 : 0;
    const goalAveragePct = done30 > 0 ? Math.min(100, Math.round((avgLoggedVal / goalTarget) * 100)) : 0;

    // 6 weekly points
    const momentumPoints = Array.from({ length: 6 }, (_, idx) => {
      const wkStart = startOfWeek(subDays(today, (5 - idx) * 7), { weekStartsOn: 1 });
      const wkEnd = endOfWeek(wkStart, { weekStartsOn: 1 });
      let wDone = 0;
      let wDue = 0;
      eachDayOfInterval({ start: wkStart, end: isAfter(wkEnd, today) ? today : wkEnd }).forEach((d) => {
        if (!habit || isDueOnDate(habit, d)) wDue++;
        if (completedDateSet.has(format(d, 'yyyy-MM-dd'))) wDone++;
      });
      return wDue > 0 ? wDone / wDue : 0;
    });

    const fullWeekNames = ['Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays', 'Sundays'];
    const weekdayPcts = weekdayDue.map((d, i) => (d > 0 ? Math.round((weekdayDone[i] / d) * 100) : 0));
    const maxWd = Math.max(...weekdayPcts);
    const bestWdIdx = weekdayPcts.indexOf(maxWd);
    const weekdayPattern = ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((l, i) => ({
      letter: l,
      ratio: weekdayPcts[i] / 100,
      isBest: maxWd > 0 && i === bestWdIdx,
    }));

    // 5. Statistics Range Card (14 / 30 / 90 days)
    const rangeStart = subDays(today, statRangeDays - 1);
    const prevRangeStart = subDays(rangeStart, statRangeDays);
    const prevRangeEnd = subDays(rangeStart, 1);

    const rangeDays = eachDayOfInterval({ start: rangeStart, end: today });
    let rangeSum = 0;
    let rangeDoneDays = 0;
    let bestVal = 0;
    let bestDate = '';

    const rawBars = rangeDays.map((d) => {
      const dStr = format(d, 'yyyy-MM-dd');
      const log = logByDate.get(dStr);
      const val =
        log?.status === 'completed' ? Math.max(log.value || 0, habit?.targetCount || 1) : 0;
      if (val > 0) {
        rangeSum += val;
        rangeDoneDays++;
        if (val >= bestVal) {
          bestVal = val;
          bestDate = format(d, 'MMM d');
        }
      }
      return {
        dateStr: dStr,
        dateLabel: format(d, 'EEE, MMM d'),
        dayNumLabel: `${d.getDate()}`,
        value: val,
      };
    });

    let prevSum = 0;
    let prevDone = 0;
    eachDayOfInterval({ start: prevRangeStart, end: prevRangeEnd }).forEach((d) => {
      const log = logByDate.get(format(d, 'yyyy-MM-dd'));
      if (log?.status === 'completed') {
        prevDone++;
        prevSum += Math.max(log.value || 0, habit?.targetCount || 1);
      }
    });

    const curDailyAvg = rangeDoneDays > 0 ? rangeSum / rangeDoneDays : 0;
    const prevDailyAvg = prevDone > 0 ? prevSum / prevDone : 0;
    const avgDeltaPct =
      prevDailyAvg > 0
        ? Math.round(((curDailyAvg - prevDailyAvg) / prevDailyAvg) * 100)
        : curDailyAvg > 0
          ? 100
          : 0;
    const maxBarVal = Math.max(bestVal, goalTarget, 1);

    const statBars = rawBars.map((b) => ({
      ...b,
      heightRatio: Math.min(1, b.value / maxBarVal),
    }));
    const statAvgLineRatio = Math.min(1, curDailyAvg / maxBarVal);

    // 6. Notes
    const notesList: DetailNoteItem[] = rawLogs
      .filter((l) => Boolean(l.notes && l.notes.trim().length > 0))
      .map((l) => {
        const raw = l.notes!.trim();
        const lines = raw.split('\n');
        const noteTitle = lines.length > 1 ? lines[0] : raw.slice(0, 32);
        const noteBody = lines.length > 1 ? lines.slice(1).join('\n') : raw;
        return {
          id: l.id,
          dateStr: l.date,
          dateLabel: format(parseISO(l.date), 'EEE, MMM d'),
          title: noteTitle,
          body: noteBody,
        };
      });

    const remindersList = safeParseHabitReminders(habit?.remindersJson);
    const remindersLabel =
      remindersList.length === 0
        ? 'Off'
        : remindersList.length === 1
          ? `${remindersList[0].startHour12}:${remindersList[0].startMinute.toString().padStart(2, '0')} ${remindersList[0].startAmPm}`
          : `${remindersList.length} set`;

    return {
      currentStreak,
      daysDone,
      bestStreak,
      calTitle,
      weekCells,
      monthCells,
      yearWeeks,
      yearMonthMarkers,
      challengeCard,
      consistencyPct,
      consistencyTier,
      momentumPoints,
      goalAveragePct,
      goalAverageValLabel: formatMetricValue(avgLoggedVal, goalUnit),
      goalTargetLabel: `of ${formatMetricValue(goalTarget, goalUnit)}`,
      weekdayPattern,
      mostActiveWeekday: maxWd > 0 ? fullWeekNames[bestWdIdx] : 'Any day',
      statRangeLabel: `${format(rangeStart, 'MMM d')} to ${format(today, 'MMM d')}`,
      statBars,
      statAvgLineRatio,
      curDailyAvg,
      goalTarget,
      goalUnit,
      dailyAvgLabel: formatMetricValue(curDailyAvg, goalUnit),
      avgDeltaPct,
      bestDayValueLabel: bestVal > 0 ? formatMetricValue(bestVal, goalUnit) : '—',
      bestDayDateLabel: bestDate || 'No entries',
      totalValueLabel: formatMetricValue(rangeSum, goalUnit),
      daysOnGoal: rangeDoneDays,
      statRangeDays,
      daysOnGoalPct: Math.round((rangeDoneDays / statRangeDays) * 100),
      notesList,
      remindersList,
      remindersLabel,
      startedDateStr: habit?.startDate || habit?.createdAt || '',
      startedLabel: habit?.startDate
        ? format(parseISO(habit.startDate), 'MMM d')
        : habit?.createdAt
          ? format(parseISO(habit.createdAt), 'MMM d')
          : 'Today',
    };
  }, [habit, rawLogs, calPeriod, calOffset, habitChallenges, habitId, statRangeDays]);

  const handleBack = useCallback(() => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  }, [router]);

  const handleEditHabit = useCallback(() => {
    void Haptics.selectionAsync();
    router.push({ pathname: '/habits/edit/[id]', params: { id: habitId } } as any);
  }, [habitId, router]);

  const handleSelectCalPeriod = useCallback((next: DetailCalendarPeriod) => {
    void Haptics.selectionAsync();
    startTransition(() => {
      setCalPeriod(next);
      setCalOffset(0);
    });
  }, []);

  const handleStepCal = useCallback((delta: number) => {
    void Haptics.selectionAsync();
    startTransition(() => setCalOffset((p) => Math.min(0, p + delta)));
  }, []);

  const handleResetCalToday = useCallback(() => {
    void Haptics.selectionAsync();
    startTransition(() => setCalOffset(0));
  }, []);

  const handleToggleDate = useCallback(
    (dateStr: string) => {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      toggleHabitDate(habitId, dateStr);
    },
    [habitId, toggleHabitDate]
  );

  const handleCycleStatRange = useCallback(() => {
    void Haptics.selectionAsync();
    setStatRangeDays((p) => (p === 14 ? 30 : p === 30 ? 90 : 14));
  }, []);

  const handleShareHabit = useCallback(async () => {
    if (!habit) return;
    setOptionsVisible(false);
    try {
      await Share.share({
        message: `${habit.title} — ${analytics.currentStreak} day streak (${analytics.daysDone} total days)!`,
      });
    } catch {
      // cancelled
    }
  }, [habit, analytics.currentStreak, analytics.daysDone]);

  const handleOpenChallenge = useCallback(
    (challengeId?: string) => {
      setOptionsVisible(false);
      if (challengeId) {
        router.push({ pathname: '/settings/challenge-detail', params: { id: challengeId } } as any);
      } else {
        router.push('/settings/challenges');
      }
    },
    [router]
  );

  const handleSaveNote = useCallback(
    (noteTitle: string, noteBody: string, dateStr?: string) => {
      const formatted = noteTitle.trim()
        ? `${noteTitle.trim()}\n${noteBody.trim()}`
        : noteBody.trim();
      if (!formatted || !habit) return;
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      const targetDate = dateStr || format(new Date(), 'yyyy-MM-dd');
      const existing = rawLogs.find((l) => l.date === targetDate);
      const status = existing?.status || 'completed';
      const val = existing?.value ?? habit.targetCount ?? 1;
      habitRepository.setHabitStatus(habitId, targetDate, status, val, formatted);
      loadHabits();
      setNoteModalVisible(false);
    },
    [habitId, habit, rawLogs, loadHabits]
  );

  const handleSaveQuickReminder = useCallback(
    (draft: Omit<HabitReminderConfig, 'id'>) => {
      if (!habit) return;
      const existing = analytics.remindersList;
      if (existing.some((r) => isSameReminderTime(r, draft))) {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        return;
      }
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      const next = [...existing, { ...draft, id: `rem_${Date.now()}` }];
      updateHabit(habit.id, {
        title: habit.title,
        description: habit.description,
        icon: habit.icon,
        category: habit.category,
        timeOfDay: habit.timeOfDay,
        frequencyType: habit.frequencyType,
        frequencyDays: habit.frequencyDays,
        targetCount: habit.targetCount,
        unit: habit.unit,
        remindersJson: JSON.stringify(next),
      });
      setAddReminderModalVisible(false);
    },
    [habit, analytics.remindersList, updateHabit]
  );

  const handleDeleteQuickReminder = useCallback(
    (remId: string) => {
      if (!habit) return;
      void Haptics.selectionAsync();
      const next = analytics.remindersList.filter((r) => r.id !== remId);
      updateHabit(habit.id, {
        title: habit.title,
        description: habit.description,
        icon: habit.icon,
        category: habit.category,
        timeOfDay: habit.timeOfDay,
        frequencyType: habit.frequencyType,
        frequencyDays: habit.frequencyDays,
        targetCount: habit.targetCount,
        unit: habit.unit,
        remindersJson: JSON.stringify(next),
      });
    },
    [habit, analytics.remindersList, updateHabit]
  );

  const handleArchiveHabit = useCallback(() => {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    setOptionsVisible(false);
    archiveHabit(habitId);
    router.back();
  }, [habitId, archiveHabit, router]);

  const handleDeleteHabit = useCallback(() => {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    setOptionsVisible(false);
    deleteHabit(habitId);
    router.back();
  }, [habitId, deleteHabit, router]);

  return {
    habit,
    rawLogs,
    analytics,
    calPeriod,
    calOffset,
    optionsVisible,
    setOptionsVisible,
    noteModalVisible,
    setNoteModalVisible,
    activityModalVisible,
    setActivityModalVisible,
    remindersModalVisible,
    setRemindersModalVisible,
    addReminderModalVisible,
    setAddReminderModalVisible,
    handleBack,
    handleEditHabit,
    handleSelectCalPeriod,
    handleStepCal,
    handleResetCalToday,
    handleToggleDate,
    handleCycleStatRange,
    handleShareHabit,
    handleOpenChallenge,
    handleSaveNote,
    handleSaveQuickReminder,
    handleDeleteQuickReminder,
    handleArchiveHabit,
    handleDeleteHabit,
  };
}
