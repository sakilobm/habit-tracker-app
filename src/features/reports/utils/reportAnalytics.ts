import {
  addDays,
  differenceInCalendarDays,
  eachDayOfInterval,
  format,
  isSameMonth,
  startOfMonth,
  subDays,
  subMonths,
} from 'date-fns';
import { HabitLog, HabitWithStatus } from '../../../types/habit';
import { HabitCategoryItem, WeeklyReportDay, WeeklyReportMode } from '../../settings/stores/settingsStore';

export const WEEKLY_REPORT_DAY_FULL: Record<WeeklyReportDay, string> = {
  Mon: 'Monday',
  Tue: 'Tuesday',
  Wed: 'Wednesday',
  Thu: 'Thursday',
  Fri: 'Friday',
  Sat: 'Saturday',
  Sun: 'Sunday',
};

export function formatWeeklySettingsSubtitle(
  mode: WeeklyReportMode,
  day: WeeklyReportDay,
  time: string
): string {
  const fullDay = WEEKLY_REPORT_DAY_FULL[day] ?? 'Sunday';
  if (mode === 'off') return 'Weekly report is turned off';
  if (mode === 'generate') return `Generates ${fullDay}s · No notification`;
  return `Reminder ${fullDay}s at ${time}`;
}

export function isHabitScheduledOnDate(habit: HabitWithStatus, date: Date): boolean {
  const dow = date.getDay(); // 0=Sun..6=Sat
  const isoDow = dow === 0 ? 7 : dow; // 1=Mon..7=Sun
  if (habit.frequencyType === 'every_day') return true;
  if (habit.frequencyType === 'weekdays') return isoDow >= 1 && isoDow <= 5;
  if (habit.frequencyType === 'weekends') return isoDow === 6 || isoDow === 7;
  if (habit.frequencyType === 'custom' && habit.frequencyDays.length > 0) {
    return habit.frequencyDays.includes(isoDow);
  }
  return true;
}

function buildCompletionLookup(logs: HabitLog[]): Map<string, Set<string>> {
  const map = new Map<string, Set<string>>();
  for (const log of logs) {
    if (log.status !== 'completed') continue;
    let set = map.get(log.date);
    if (!set) {
      set = new Set<string>();
      map.set(log.date, set);
    }
    set.add(log.habitId);
  }
  return map;
}

export interface WeeklyDayBar {
  dateStr: string;
  letter: string;
  done: number;
  due: number;
  ratio: number;
}

export interface WeeklyHabitAttentionItem {
  id: string;
  title: string;
  doneDays: number;
  dueDays: number;
  ratio: number;
}

export interface WeeklyReportSummary {
  weekKey: string;
  dateRangeLabel: string;
  pct: number;
  deltaPts: number;
  headline: string;
  tipMessage: string;
  dayBars: WeeklyDayBar[];
  doneCount: number;
  dueCount: number;
  perfectDays: number;
  needsAttention: WeeklyHabitAttentionItem[];
}

export function computeWeeklyReport(
  habits: HabitWithStatus[],
  weekStart: Date,
  currentLogs: HabitLog[],
  prevLogs: HabitLog[]
): WeeklyReportSummary {
  const weekEnd = addDays(weekStart, 6);
  const weekKey = format(weekStart, 'yyyy-MM-dd');
  const dateRangeLabel = isSameMonth(weekStart, weekEnd)
    ? `${format(weekStart, 'MMM d')} – ${format(weekEnd, 'd')}`
    : `${format(weekStart, 'MMM d')} – ${format(weekEnd, 'MMM d')}`;

  const curLookup = buildCompletionLookup(currentLogs);
  const prevLookup = buildCompletionLookup(prevLogs);

  const dayLetters = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const dayBars: WeeklyDayBar[] = [];
  let doneCount = 0;
  let dueCount = 0;
  let perfectDays = 0;

  const habitStats = new Map<string, { done: number; due: number }>();
  for (const h of habits) habitStats.set(h.id, { done: 0, due: 0 });

  for (let i = 0; i < 7; i++) {
    const d = addDays(weekStart, i);
    const dStr = format(d, 'yyyy-MM-dd');
    const doneSet = curLookup.get(dStr);
    let dayDue = 0;
    let dayDone = 0;

    for (const h of habits) {
      if (!isHabitScheduledOnDate(h, d)) continue;
      dayDue += 1;
      const entry = habitStats.get(h.id)!;
      entry.due += 1;
      if (doneSet?.has(h.id)) {
        dayDone += 1;
        entry.done += 1;
      }
    }

    doneCount += dayDone;
    dueCount += dayDue;
    if (dayDue > 0 && dayDone === dayDue) perfectDays += 1;

    dayBars.push({
      dateStr: dStr,
      letter: dayLetters[i],
      done: dayDone,
      due: dayDue,
      ratio: dayDue > 0 ? dayDone / dayDue : 0,
    });
  }

  let prevDone = 0;
  let prevDue = 0;
  const prevStart = subDays(weekStart, 7);
  for (let i = 0; i < 7; i++) {
    const d = addDays(prevStart, i);
    const doneSet = prevLookup.get(format(d, 'yyyy-MM-dd'));
    for (const h of habits) {
      if (!isHabitScheduledOnDate(h, d)) continue;
      prevDue += 1;
      if (doneSet?.has(h.id)) prevDone += 1;
    }
  }

  const pct = dueCount > 0 ? Math.round((doneCount / dueCount) * 100) : 0;
  const prevPct = prevDue > 0 ? Math.round((prevDone / prevDue) * 100) : 0;
  const deltaPts = pct - prevPct;

  const headline =
    pct === 0
      ? 'A slow week'
      : pct < 40
        ? 'Getting started'
        : pct < 70
          ? 'Building momentum'
          : pct < 90
            ? 'Strong week'
            : 'Outstanding week';

  const needsAttention: WeeklyHabitAttentionItem[] = habits
    .map((h) => {
      const st = habitStats.get(h.id) ?? { done: 0, due: 0 };
      const ratio = st.due > 0 ? st.done / st.due : 0;
      return {
        id: h.id,
        title: h.title,
        doneDays: st.done,
        dueDays: st.due,
        ratio,
      };
    })
    .filter((item) => item.dueDays > 0 && item.doneDays < item.dueDays)
    .sort((a, b) => a.ratio - b.ratio);

  const tipMessage =
    habits.length === 0
      ? 'Add one simple daily habit to start building your weekly rhythm.'
      : pct < 25
        ? 'Too many habits slipped at once. Pick one or two to protect this week and let the rest wait.'
        : pct < 70
          ? `Focus on tightening "${needsAttention[0]?.title ?? habits[0].title}" early in the day to lift weekly consistency.`
          : 'Great rhythm across the week. Keep your streak anchors steady and protect rest days.';

  return {
    weekKey,
    dateRangeLabel,
    pct,
    deltaPts,
    headline,
    tipMessage,
    dayBars,
    doneCount,
    dueCount,
    perfectDays,
    needsAttention,
  };
}

export type ReportPresetKey = '7d' | '30d' | '12m' | 'custom';

export interface ActivityTrendBar {
  label: string;
  fullLabel: string;
  done: number;
  due: number;
  pct: number;
}

export interface PerfectDayCell {
  dateStr: string;
  inPeriod: boolean;
  ratio: number; // 0..1
}

export interface TopHabitReportRow {
  habit: HabitWithStatus;
  doneDays: number;
  dueDays: number;
  pct: number;
}

export interface TopCategoryReportRow {
  id: string;
  name: string;
  icon: string;
  color: string;
  bgTint: string;
  habitCount: number;
  doneDays: number;
  dueDays: number;
  pct: number;
  isUncategorized: boolean;
}

export interface RangeReportSummary {
  title: string;
  subtitle: string;
  topStreak: number;
  topStreakHabit: string;
  bestStreak: number;
  bestStreakHabit: string;
  completedCount: number;
  dueCount: number;
  consistencyPct: number;
  perfectDays: number;
  totalDays: number;
  habitsTracked: number;
  maxBarDue: number;
  activityBars: ActivityTrendBar[];
  heatmapCells: PerfectDayCell[]; // 16 cols x 7 rows (112 cells)
  topHabits: TopHabitReportRow[];
  topCategories: TopCategoryReportRow[];
}

export function resolveReportWindow(
  preset: ReportPresetKey,
  customStart?: string,
  customEnd?: string
): { title: string; subtitle: string; startDate: Date; endDate: Date } {
  const today = new Date();
  if (preset === '30d') {
    const start = subDays(today, 29);
    return {
      title: 'Last 30 days',
      subtitle: `${format(start, 'MMM d')} – ${format(today, 'MMM d')}`,
      startDate: start,
      endDate: today,
    };
  }
  if (preset === '12m') {
    const start = startOfMonth(subMonths(today, 11));
    return {
      title: 'Last 12 months',
      subtitle: `${format(start, 'MMM yyyy')} – ${format(today, 'MMM yyyy')}`,
      startDate: start,
      endDate: today,
    };
  }
  if (preset === 'custom' && customStart && customEnd) {
    const parsedA = new Date(`${customStart}T00:00:00`);
    const parsedB = new Date(`${customEnd}T00:00:00`);
    const validA = Number.isNaN(parsedA.getTime()) ? subDays(today, 6) : parsedA;
    const validB = Number.isNaN(parsedB.getTime()) ? today : parsedB;
    const start = validA <= validB ? validA : validB;
    const end = validA <= validB ? validB : validA;
    return {
      title: 'Custom report',
      subtitle: `${format(start, 'MMM d')} – ${format(end, 'MMM d, yyyy')}`,
      startDate: start,
      endDate: end,
    };
  }
  const start7 = subDays(today, 6);
  return {
    title: 'Last 7 days',
    subtitle: `${format(start7, 'MMM d')} – ${format(today, 'MMM d')}`,
    startDate: start7,
    endDate: today,
  };
}

export function computeRangeReport(
  habits: HabitWithStatus[],
  logs: HabitLog[],
  preset: ReportPresetKey,
  startDate: Date,
  endDate: Date,
  title: string,
  subtitle: string,
  categories: HabitCategoryItem[]
): RangeReportSummary {
  const lookup = buildCompletionLookup(logs);
  const allDays = eachDayOfInterval({ start: startDate, end: endDate });
  const totalDays = allDays.length;

  let completedCount = 0;
  let dueCount = 0;
  let perfectDays = 0;

  const habitTotals = new Map<string, { done: number; due: number }>();
  for (const h of habits) habitTotals.set(h.id, { done: 0, due: 0 });

  const dailyRecords: { date: Date; dateStr: string; done: number; due: number }[] = [];

  for (const d of allDays) {
    const dStr = format(d, 'yyyy-MM-dd');
    const doneSet = lookup.get(dStr);
    let dDone = 0;
    let dDue = 0;

    for (const h of habits) {
      if (!isHabitScheduledOnDate(h, d)) continue;
      dDue += 1;
      const entry = habitTotals.get(h.id)!;
      entry.due += 1;
      if (doneSet?.has(h.id)) {
        dDone += 1;
        entry.done += 1;
      }
    }

    completedCount += dDone;
    dueCount += dDue;
    if (dDue > 0 && dDone === dDue) perfectDays += 1;
    dailyRecords.push({ date: d, dateStr: dStr, done: dDone, due: dDue });
  }

  // Activity Trend Bars
  const activityBars: ActivityTrendBar[] = [];
  if (preset === '12m' || totalDays > 65) {
    const monthBuckets = new Map<string, { label: string; fullLabel: string; done: number; due: number }>();
    for (const rec of dailyRecords) {
      const mKey = format(rec.date, 'yyyy-MM');
      let b = monthBuckets.get(mKey);
      if (!b) {
        b = {
          label: format(rec.date, 'MMM').slice(0, 1),
          fullLabel: format(rec.date, 'MMMM yyyy'),
          done: 0,
          due: 0,
        };
        monthBuckets.set(mKey, b);
      }
      b.done += rec.done;
      b.due += rec.due;
    }
    for (const b of monthBuckets.values()) {
      activityBars.push({
        label: b.label,
        fullLabel: b.fullLabel,
        done: b.done,
        due: b.due,
        pct: b.due > 0 ? Math.round((b.done / b.due) * 100) : 0,
      });
    }
  } else if (totalDays <= 10) {
    for (const rec of dailyRecords) {
      activityBars.push({
        label: format(rec.date, 'EEE'),
        fullLabel: format(rec.date, 'EEE, MMM d'),
        done: rec.done,
        due: rec.due,
        pct: rec.due > 0 ? Math.round((rec.done / rec.due) * 100) : 0,
      });
    }
  } else {
    // Group into ~7 clean multi-day buckets for 11..65 day ranges
    const bucketSize = Math.ceil(totalDays / 7);
    for (let i = 0; i < dailyRecords.length; i += bucketSize) {
      const slice = dailyRecords.slice(i, i + bucketSize);
      const bDone = slice.reduce((acc, r) => acc + r.done, 0);
      const bDue = slice.reduce((acc, r) => acc + r.due, 0);
      const firstD = slice[0].date;
      const lastD = slice[slice.length - 1].date;
      activityBars.push({
        label: format(firstD, 'M/d'),
        fullLabel:
          slice.length === 1
            ? format(firstD, 'EEE, MMM d')
            : `${format(firstD, 'MMM d')} – ${format(lastD, 'MMM d')}`,
        done: bDone,
        due: bDue,
        pct: bDue > 0 ? Math.round((bDone / bDue) * 100) : 0,
      });
    }
  }

  const maxBarDue = Math.max(1, ...activityBars.map((b) => b.due));

  // 16 cols x 7 rows (112 days) Perfect Days Grid ending on endDate
  const startStr = format(startDate, 'yyyy-MM-dd');
  const endStr = format(endDate, 'yyyy-MM-dd');
  const heatmapCells: PerfectDayCell[] = [];
  const totalGridDays = 16 * 7;
  for (let offset = totalGridDays - 1; offset >= 0; offset--) {
    const d = subDays(endDate, offset);
    const dStr = format(d, 'yyyy-MM-dd');
    const inPeriod = dStr >= startStr && dStr <= endStr;
    let ratio = 0;
    if (inPeriod && habits.length > 0) {
      const doneSet = lookup.get(dStr);
      let dDone = 0;
      let dDue = 0;
      for (const h of habits) {
        if (!isHabitScheduledOnDate(h, d)) continue;
        dDue += 1;
        if (doneSet?.has(h.id)) dDone += 1;
      }
      ratio = dDue > 0 ? dDone / dDue : 0;
    }
    heatmapCells.push({ dateStr: dStr, inPeriod, ratio });
  }

  // Top Streak & Best Streak across habits
  let topStreak = 0;
  let topStreakHabit = habits[0]?.title ?? 'No habits';
  let bestStreak = 0;
  let bestStreakHabit = habits[0]?.title ?? 'No habits';
  for (const h of habits) {
    if (h.currentStreak > topStreak) {
      topStreak = h.currentStreak;
      topStreakHabit = h.title;
    }
    if (h.bestStreak > bestStreak) {
      bestStreak = h.bestStreak;
      bestStreakHabit = h.title;
    }
  }

  const topHabits: TopHabitReportRow[] = habits
    .map((h) => {
      const st = habitTotals.get(h.id) ?? { done: 0, due: 0 };
      const pct = st.due > 0 ? Math.round((st.done / st.due) * 100) : 0;
      return { habit: h, doneDays: st.done, dueDays: st.due, pct };
    })
    .sort((a, b) => b.pct - a.pct || b.habit.currentStreak - a.habit.currentStreak);

  // Top Categories
  const categoryBuckets = new Map<string, TopCategoryReportRow>();
  for (const row of topHabits) {
    const rawKey = (row.habit.category || '').trim().toLowerCase();
    const matched = categories.find(
      (c) => c.id.toLowerCase() === rawKey || c.name.trim().toLowerCase() === rawKey
    );
    const bucketKey = matched ? matched.id : '__uncategorized__';
    let entry = categoryBuckets.get(bucketKey);
    if (!entry) {
      entry = matched
        ? {
            id: matched.id,
            name: matched.name,
            icon: matched.icon,
            color: matched.color,
            bgTint: matched.bgTint,
            habitCount: 0,
            doneDays: 0,
            dueDays: 0,
            pct: 0,
            isUncategorized: false,
          }
        : {
            id: '__uncategorized__',
            name: 'Uncategorized',
            icon: 'layers-outline',
            color: '#FFFFFF',
            bgTint: '#4B5563',
            habitCount: 0,
            doneDays: 0,
            dueDays: 0,
            pct: 0,
            isUncategorized: true,
          };
      categoryBuckets.set(bucketKey, entry);
    }
    entry.habitCount += 1;
    entry.doneDays += row.doneDays;
    entry.dueDays += row.dueDays;
  }

  const topCategories = Array.from(categoryBuckets.values())
    .map((c) => ({
      ...c,
      pct: c.dueDays > 0 ? Math.round((c.doneDays / c.dueDays) * 100) : 0,
    }))
    .sort((a, b) => b.pct - a.pct || b.habitCount - a.habitCount);

  return {
    title,
    subtitle,
    topStreak,
    topStreakHabit,
    bestStreak,
    bestStreakHabit,
    completedCount,
    dueCount,
    consistencyPct: dueCount > 0 ? Math.round((completedCount / dueCount) * 100) : 0,
    perfectDays,
    totalDays,
    habitsTracked: habits.length,
    maxBarDue,
    activityBars,
    heatmapCells,
    topHabits,
    topCategories,
  };
}

export function countInclusiveDays(start: Date, end: Date): number {
  return Math.max(1, differenceInCalendarDays(end, start) + 1);
}
