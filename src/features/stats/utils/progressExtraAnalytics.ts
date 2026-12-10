import { format, getHours, isAfter, isWithinInterval } from 'date-fns';
import { HabitLog, HabitWithStatus } from '../../../types/habit';
import { HabitCategoryItem } from '../../settings/stores/settingsStore';

export interface ByTheNumbersItem {
  habit: HabitWithStatus;
  totalValueLabel: string;
  loggedDays: number;
  bestValueLabel: string;
  deltaLabel: string;
  deltaTone: 'positive' | 'negative' | 'neutral';
}

export interface TimeInvestedHabitSegment {
  habit: HabitWithStatus;
  minutes: number;
  durationLabel: string;
  sharePct: number;
  color: string;
}

export interface TimeInvestedData {
  totalLabel: string;
  sessionsCount: number;
  activeDaysCount: number;
  longestLabel: string;
  dailyAvgLabel: string;
  withTimerCount: number;
  segments: TimeInvestedHabitSegment[];
}

export interface HeldLineItem {
  habit: HabitWithStatus;
  underDays: number;
  elapsedDays: number;
  bestRun: number;
  underBudgetLabel: string;
  ratio: number;
}

export interface HeldTheLineData {
  keptPct: number;
  items: HeldLineItem[];
}

export interface WhenYouShowUpData {
  totalCheckIns: number;
  hourlyCounts: number[]; // 24 entries (0..23)
  busiestHourLabel: string;
  morningPct: number;
  afternoonPct: number;
  eveningPct: number;
  nightPct: number;
}

export interface CategoryStatItem {
  id: string;
  name: string;
  icon: string;
  color: string;
  bgTint: string;
  habitCount: number;
  doneCount: number;
  dueCount: number;
  pct: number;
  sharePct: number;
}

export interface MilestoneBadgeItem {
  id: string;
  habitTitle: string;
  daysTarget: number;
  tier: 'bronze' | 'silver' | 'gold';
  earnedDateLabel: string;
}

export interface WhatChangedItem {
  id: string;
  monthLabel: string;
  dayNumber: string;
  actionLabel: string;
  habitTitle: string;
}

export interface InYourWordsItem {
  id: string;
  text: string;
  sourceLabel: string;
}

const SEGMENT_COLORS = ['#FACC15', '#7C83FD', '#14B8A6', '#F43F5E', '#38BDF8', '#A855F7'];

export function formatMinutesLabel(mins: number): string {
  const m = Math.max(0, Math.round(mins));
  if (m === 0) return '0m';
  const hrs = Math.floor(m / 60);
  const rem = m % 60;
  if (hrs === 0) return `${rem} min`;
  if (rem === 0) return `${hrs}h`;
  return `${hrs}h ${rem}m`;
}

export function formatShortDuration(mins: number): string {
  const m = Math.max(0, Math.round(mins));
  if (m === 0) return '0m';
  const hrs = Math.floor(m / 60);
  const rem = m % 60;
  if (hrs === 0) return `${rem}m`;
  if (rem === 0) return `${hrs}h`;
  return `${hrs}h ${rem}m`;
}

function isTimeUnit(unit: string): boolean {
  const u = (unit || '').trim().toLowerCase();
  return u === 'min' || u === 'mins' || u === 'minute' || u === 'minutes' || u === 'hr' || u === 'hrs' || u === 'hour' || u === 'hours';
}

function toMinutes(value: number, unit: string): number {
  const u = (unit || '').trim().toLowerCase();
  if (u.startsWith('hr') || u.startsWith('hour')) return value * 60;
  return value;
}

function formatUnitTotal(value: number, unit: string): string {
  const cleanUnit = (unit || 'times').trim() || 'times';
  if (isTimeUnit(cleanUnit)) {
    return formatMinutesLabel(toMinutes(value, cleanUnit));
  }
  const rounded = Number.isInteger(value) ? `${value}` : value.toFixed(1);
  return `${rounded} ${cleanUnit === 'time' && value !== 1 ? 'times' : cleanUnit}`;
}

function isLimitHabit(habit: HabitWithStatus): boolean {
  const text = `${habit.title} ${habit.unit}`.toLowerCase();
  return (
    text.includes('limit') ||
    text.includes('avoid') ||
    text.includes('sugar') ||
    text.includes('caffeine') ||
    text.includes('no ') ||
    text.includes('quit')
  );
}

export function computeExtraProgressAnalytics(params: {
  habits: HabitWithStatus[];
  periodStart: Date;
  periodEnd: Date;
  prevStart: Date;
  prevEnd: Date;
  today: Date;
  periodDays: Date[];
  allLogs: HabitLog[];
  categories: HabitCategoryItem[];
  weeklyReflections: Record<string, string>;
  isHabitDueOnDate: (habit: HabitWithStatus, d: Date) => boolean;
}): {
  byTheNumbers: ByTheNumbersItem[];
  timeInvested: TimeInvestedData;
  heldTheLine: HeldTheLineData;
  whenYouShowUp: WhenYouShowUpData;
  categoriesBreakdown: CategoryStatItem[];
  milestones: MilestoneBadgeItem[];
  whatChanged: WhatChangedItem[];
  inYourWords: InYourWordsItem[];
  changedDateSet: Set<string>;
} {
  const {
    habits,
    periodStart,
    periodEnd,
    prevStart,
    prevEnd,
    today,
    periodDays,
    allLogs,
    categories,
    weeklyReflections,
    isHabitDueOnDate,
  } = params;

  const periodStartStr = format(periodStart, 'yyyy-MM-dd');
  const periodEndStr = format(periodEnd, 'yyyy-MM-dd');
  const prevStartStr = format(prevStart, 'yyyy-MM-dd');
  const prevEndStr = format(prevEnd, 'yyyy-MM-dd');

  const periodLogs = allLogs.filter((l) => l.date >= periodStartStr && l.date <= periodEndStr);
  const prevLogs = allLogs.filter((l) => l.date >= prevStartStr && l.date <= prevEndStr);
  const completedPeriodLogs = periodLogs.filter((l) => l.status === 'completed');

  const habitById = new Map(habits.map((h) => [h.id, h]));

  // 1. By the numbers
  const curByHabit = new Map<string, { total: number; days: Set<string>; best: number }>();
  const prevByHabit = new Map<string, number>();

  for (const log of completedPeriodLogs) {
    const val = Math.max(1, log.value || 1);
    let rec = curByHabit.get(log.habitId);
    if (!rec) {
      rec = { total: 0, days: new Set(), best: 0 };
      curByHabit.set(log.habitId, rec);
    }
    rec.total += val;
    rec.days.add(log.date);
    if (val > rec.best) rec.best = val;
  }

  for (const log of prevLogs) {
    if (log.status !== 'completed') continue;
    prevByHabit.set(log.habitId, (prevByHabit.get(log.habitId) || 0) + Math.max(1, log.value || 1));
  }

  const byTheNumbers: ByTheNumbersItem[] = habits
    .map((habit) => {
      const rec = curByHabit.get(habit.id);
      const total = rec?.total ?? 0;
      const loggedDays = rec?.days.size ?? 0;
      const best = rec?.best ?? 0;
      const prevTotal = prevByHabit.get(habit.id) ?? 0;

      let deltaLabel = '0';
      let deltaTone: ByTheNumbersItem['deltaTone'] = 'neutral';
      if (prevTotal === 0 && total > 0) {
        deltaLabel = 'New';
      } else if (total > prevTotal) {
        deltaLabel = `+${total - prevTotal}`;
        deltaTone = 'positive';
      } else if (total < prevTotal) {
        deltaLabel = `${total - prevTotal}`;
        deltaTone = 'negative';
      }

      return {
        habit,
        totalValueLabel: formatUnitTotal(total, habit.unit),
        loggedDays,
        bestValueLabel: formatUnitTotal(best, habit.unit),
        deltaLabel,
        deltaTone,
      };
    })
    .sort((a, b) => b.loggedDays - a.loggedDays || b.habit.currentStreak - a.habit.currentStreak);

  // 2. Time invested
  const timeLogsByHabit = new Map<string, number>();
  const sessionDays = new Set<string>();
  let sessionsCount = 0;
  let longestMins = 0;
  let totalMinutes = 0;

  for (const log of completedPeriodLogs) {
    const h = habitById.get(log.habitId);
    if (!h) continue;
    const mins = isTimeUnit(h.unit)
      ? toMinutes(Math.max(1, log.value || h.targetCount || 15), h.unit)
      : 15; // standard 15m session weight if no timed habits logged yet and timed filter applies
    if (!isTimeUnit(h.unit) && !h.title.toLowerCase().includes('read') && !h.title.toLowerCase().includes('sunlight') && !h.title.toLowerCase().includes('thoughts')) {
      continue;
    }
    sessionsCount += 1;
    sessionDays.add(log.date);
    totalMinutes += mins;
    if (mins > longestMins) longestMins = mins;
    timeLogsByHabit.set(h.id, (timeLogsByHabit.get(h.id) || 0) + mins);
  }

  const timeSegments: TimeInvestedHabitSegment[] = Array.from(timeLogsByHabit.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([hid, mins], idx) => {
      const h = habitById.get(hid)!;
      return {
        habit: h,
        minutes: mins,
        durationLabel: formatShortDuration(mins),
        sharePct: totalMinutes > 0 ? Math.round((mins / totalMinutes) * 100) : 0,
        color: SEGMENT_COLORS[idx % SEGMENT_COLORS.length],
      };
    });

  const timeInvested: TimeInvestedData = {
    totalLabel: formatShortDuration(totalMinutes),
    sessionsCount,
    activeDaysCount: sessionDays.size,
    longestLabel: formatShortDuration(longestMins),
    dailyAvgLabel: formatShortDuration(
      sessionDays.size > 0 ? Math.round(totalMinutes / sessionDays.size) : 0
    ),
    withTimerCount: 0,
    segments: timeSegments,
  };

  // 3. Held the line
  const limitHabits = habits.filter(isLimitHabit);
  const logByKey = new Map(periodLogs.map((l) => [`${l.habitId}_${l.date}`, l]));
  const heldItems: HeldLineItem[] = limitHabits.map((habit) => {
    let elapsedDays = 0;
    let underDays = 0;
    let curRun = 0;
    let bestRun = 0;
    for (const d of periodDays) {
      if (isAfter(d, today) || !isHabitDueOnDate(habit, d)) continue;
      elapsedDays += 1;
      const dStr = format(d, 'yyyy-MM-dd');
      const status = logByKey.get(`${habit.id}_${dStr}`)?.status;
      if (status === 'completed') {
        underDays += 1;
        curRun += 1;
        if (curRun > bestRun) bestRun = curRun;
      } else {
        curRun = 0;
      }
    }
    return {
      habit,
      underDays,
      elapsedDays,
      bestRun,
      underBudgetLabel: `${underDays * habit.targetCount} ${habit.unit || 'units'}`,
      ratio: elapsedDays > 0 ? underDays / elapsedDays : 0,
    };
  });

  const totalHeldDone = heldItems.reduce((a, b) => a + b.underDays, 0);
  const totalHeldElapsed = heldItems.reduce((a, b) => a + b.elapsedDays, 0);
  const heldTheLine: HeldTheLineData = {
    keptPct: totalHeldElapsed > 0 ? Math.round((totalHeldDone / totalHeldElapsed) * 100) : 0,
    items: heldItems,
  };

  // 4. When you show up
  const hourlyCounts = new Array(24).fill(0);
  let morning = 0;
  let afternoon = 0;
  let evening = 0;
  let night = 0;

  for (const log of completedPeriodLogs) {
    const dt = log.createdAt ? new Date(log.createdAt) : null;
    let hr = dt && !Number.isNaN(dt.getTime()) ? getHours(dt) : 12;
    const h = habitById.get(log.habitId);
    if (!log.createdAt && h) {
      hr = h.timeOfDay === 'morning' ? 8 : h.timeOfDay === 'afternoon' ? 14 : h.timeOfDay === 'evening' ? 19 : 12;
    }
    hourlyCounts[hr] += 1;
    if (hr >= 5 && hr < 12) morning += 1;
    else if (hr >= 12 && hr < 17) afternoon += 1;
    else if (hr >= 17 && hr < 21) evening += 1;
    else night += 1;
  }

  const totalShow = completedPeriodLogs.length;
  let bestHr = 17;
  let bestHrCount = 0;
  for (let hr = 0; hr < 24; hr++) {
    if (hourlyCounts[hr] > bestHrCount) {
      bestHrCount = hourlyCounts[hr];
      bestHr = hr;
    }
  }
  const busiestHourLabel =
    totalShow === 0
      ? '—'
      : bestHr === 0
        ? '12 AM'
        : bestHr < 12
          ? `${bestHr} AM`
          : bestHr === 12
            ? '12 PM'
            : `${bestHr - 12} PM`;

  const whenYouShowUp: WhenYouShowUpData = {
    totalCheckIns: totalShow,
    hourlyCounts,
    busiestHourLabel,
    morningPct: totalShow > 0 ? Math.round((morning / totalShow) * 100) : 0,
    afternoonPct: totalShow > 0 ? Math.round((afternoon / totalShow) * 100) : 0,
    eveningPct: totalShow > 0 ? Math.round((evening / totalShow) * 100) : 0,
    nightPct: totalShow > 0 ? Math.round((night / totalShow) * 100) : 0,
  };

  // 5. Categories breakdown
  const catBuckets = new Map<string, CategoryStatItem>();
  for (const h of habits) {
    const rawCat = (h.category || '').trim().toLowerCase();
    const matched = categories.find(
      (c) => c.id.toLowerCase() === rawCat || c.name.trim().toLowerCase() === rawCat
    );
    const key = matched ? matched.id : '__uncategorized__';
    let entry = catBuckets.get(key);
    if (!entry) {
      entry = matched
        ? {
            id: matched.id,
            name: matched.name,
            icon: matched.icon,
            color: matched.color,
            bgTint: matched.bgTint,
            habitCount: 0,
            doneCount: 0,
            dueCount: 0,
            pct: 0,
            sharePct: 0,
          }
        : {
            id: '__uncategorized__',
            name: 'Uncategorized',
            icon: 'pie-chart-outline',
            color: '#64748B',
            bgTint: '#F1F3F8',
            habitCount: 0,
            doneCount: 0,
            dueCount: 0,
            pct: 0,
            sharePct: 0,
          };
      catBuckets.set(key, entry);
    }
    entry.habitCount += 1;
    for (const d of periodDays) {
      if (isAfter(d, today) || !isHabitDueOnDate(h, d)) continue;
      entry.dueCount += 1;
      const dStr = format(d, 'yyyy-MM-dd');
      if (logByKey.get(`${h.id}_${dStr}`)?.status === 'completed') {
        entry.doneCount += 1;
      }
    }
  }

  const totalCatDone = Math.max(
    1,
    Array.from(catBuckets.values()).reduce((sum, c) => sum + c.doneCount, 0)
  );
  const categoriesBreakdown = Array.from(catBuckets.values())
    .map((c) => ({
      ...c,
      pct: c.dueCount > 0 ? Math.round((c.doneCount / c.dueCount) * 100) : 0,
      sharePct: Math.round((c.doneCount / totalCatDone) * 100),
    }))
    .sort((a, b) => b.pct - a.pct || b.doneCount - a.doneCount);

  // 6. Milestones earned in period
  const milestones: MilestoneBadgeItem[] = [];
  const milestoneThresholds: { days: number; tier: MilestoneBadgeItem['tier'] }[] = [
    { days: 30, tier: 'gold' },
    { days: 14, tier: 'silver' },
    { days: 7, tier: 'silver' },
    { days: 3, tier: 'bronze' },
  ];
  for (const h of habits) {
    const streak = Math.max(h.currentStreak, h.bestStreak);
    const hit = milestoneThresholds.find((m) => streak >= m.days);
    if (hit) {
      milestones.push({
        id: `ms_${h.id}_${hit.days}`,
        habitTitle: h.title,
        daysTarget: hit.days,
        tier: hit.tier,
        earnedDateLabel: format(today, 'MMM d'),
      });
    }
  }

  // 7. What changed + dots
  const changedDateSet = new Set<string>();
  const whatChanged: WhatChangedItem[] = [];
  for (const h of habits) {
    if (!h.createdAt) continue;
    const cDate = new Date(h.createdAt);
    if (Number.isNaN(cDate.getTime())) continue;
    if (isWithinInterval(cDate, { start: periodStart, end: periodEnd })) {
      changedDateSet.add(format(cDate, 'yyyy-MM-dd'));
      whatChanged.push({
        id: `chg_${h.id}`,
        monthLabel: format(cDate, 'MMM').toUpperCase(),
        dayNumber: format(cDate, 'd'),
        actionLabel: 'Started',
        habitTitle: h.title,
      });
    }
  }
  whatChanged.reverse();

  // 8. In your words (notes + weekly reflections)
  const inYourWords: InYourWordsItem[] = [];
  for (const log of [...periodLogs].reverse()) {
    if (log.notes && log.notes.trim().length > 0) {
      const h = habitById.get(log.habitId);
      const dt = new Date(`${log.date}T00:00:00`);
      const dLabel = Number.isNaN(dt.getTime()) ? log.date : format(dt, 'EEE, MMM d');
      inYourWords.push({
        id: `word_${log.id}`,
        text: log.notes.trim(),
        sourceLabel: `${h?.title ?? 'Habit'} · ${dLabel}`,
      });
    }
  }
  for (const [wKey, txt] of Object.entries(weeklyReflections)) {
    if (txt && txt.trim().length > 0 && wKey >= periodStartStr && wKey <= periodEndStr) {
      inYourWords.push({
        id: `refl_${wKey}`,
        text: txt.trim(),
        sourceLabel: `Weekly reflection · ${wKey}`,
      });
    }
  }

  return {
    byTheNumbers,
    timeInvested,
    heldTheLine,
    whenYouShowUp,
    categoriesBreakdown,
    milestones,
    whatChanged,
    inYourWords,
    changedDateSet,
  };
}
