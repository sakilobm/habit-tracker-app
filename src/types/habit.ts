/**
 * Habit Tracking Core Type Definitions
 * Represents habits, logs, frequencies, view modes, and statistical analytics.
 */

export type HabitLayoutMode = 'list' | 'dual' | 'grid';

export type TimeOfDay = 'morning' | 'afternoon' | 'evening' | 'anytime';

export type FrequencyType = 'every_day' | 'weekdays' | 'weekends' | 'custom';

export type HabitLogStatus = 'completed' | 'skipped' | 'pending';

export type HabitPriority = 'urgent' | 'high' | 'medium' | 'low';

export type HabitComparator = 'exact' | 'at_least' | 'at_most' | 'less_than' | 'greater_than';

export type AutoTrackMode = 'off' | 'health' | 'usage' | 'place';

export interface AutoTrackConfig {
  mode: AutoTrackMode;
  healthMetric?: 'exercise' | 'workout' | 'sleep';
  appId?: string;
  appName?: string;
  placeName?: string;
  radius?: 100 | 150 | 300 | 500;
  useCurrentLocation?: boolean;
}

export interface Habit {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: string;
  timeOfDay: TimeOfDay;
  frequencyType: FrequencyType;
  frequencyDays: number[]; // 1 = Mon, 7 = Sun
  targetCount: number;
  unit: string;
  createdAt: string;
  archived?: boolean;
  color?: string;
  priority?: HabitPriority;
  comparator?: HabitComparator;
  startDate?: string;
  endDate?: string;
  remindersJson?: string;
  autoTrackJson?: string;
}

export interface HabitLog {
  id: string;
  habitId: string;
  date: string; // YYYY-MM-DD
  status: HabitLogStatus;
  value: number;
  notes?: string;
  createdAt: string;
}

export interface HabitWithStatus extends Habit {
  status: HabitLogStatus;
  currentValue: number;
  isCompleted: boolean;
  isSkipped: boolean;
  currentStreak: number;
  bestStreak: number;
  totalDays: number;
  daysCompleted: number;
  consistencyPercentage: number;
}

export interface HabitStatistics {
  habitId: string;
  consistencyPercentage: number;
  daysDone: number;
  totalDays: number;
  daysMissed: number;
  bestRun: number;
  currentRun: number;
  streak: number;
  unlockedLevel: number; // 1, 2, or 3
  checkInsNeededForInsights: number;
  dailyHistory: { date: string; dayNumber: number; completed: boolean }[];
}

