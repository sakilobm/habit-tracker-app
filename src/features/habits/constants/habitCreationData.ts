import { FrequencyType, HabitComparator, HabitPriority, TimeOfDay } from '../../../types/habit';

export type WizardStepKey = 'basics' | 'measure' | 'schedule' | 'review';

export type HabitMeasureType =
  | 'yes_no'
  | 'number'
  | 'duration'
  | 'checklist'
  | 'limit'
  | 'quit'
  | 'counter'
  | 'rating';

export type GoalComparator = HabitComparator;

export interface ComparatorOptionMeta {
  id: HabitComparator;
  symbol: string;
  title: string;
  subtitle: string;
}

export const COMPARATOR_OPTIONS: ComparatorOptionMeta[] = [
  { id: 'exact', symbol: '=', title: 'Equal to', subtitle: 'Hit exactly the value' },
  { id: 'at_least', symbol: '≥', title: 'At least', subtitle: 'Reach the value or more' },
  { id: 'at_most', symbol: '≤', title: 'At most', subtitle: 'Stay under or at the value' },
  { id: 'less_than', symbol: '<', title: 'Less than', subtitle: 'Stay strictly under the value' },
  { id: 'greater_than', symbol: '>', title: 'Greater than', subtitle: 'Go strictly over the value' },
];

export interface PriorityOptionMeta {
  id: HabitPriority;
  label: string;
  bars: 0 | 1 | 2 | 3; // 0 = warning icon
  activeBg: string;
  activeBorder: string;
  activeTint: string;
}

export const PRIORITY_OPTIONS: PriorityOptionMeta[] = [
  { id: 'urgent', label: 'Urgent', bars: 0, activeBg: '#F9ECEC', activeBorder: '#E5A1A1', activeTint: '#DC2626' },
  { id: 'high', label: 'High', bars: 3, activeBg: '#F4EAE4', activeBorder: '#D5B09B', activeTint: '#B45309' },
  { id: 'medium', label: 'Medium', bars: 2, activeBg: '#E6E7EB', activeBorder: '#B4B9C4', activeTint: '#475569' },
  { id: 'low', label: 'Low', bars: 1, activeBg: '#E6E7EB', activeBorder: '#B4B9C4', activeTint: '#64748B' },
];

export const EDIT_DURATION_PRESETS: { label: string; minutes: number }[] = [
  { label: '5 min', minutes: 5 },
  { label: '10 min', minutes: 10 },
  { label: '15 min', minutes: 15 },
  { label: '20 min', minutes: 20 },
  { label: '30 min', minutes: 30 },
  { label: '45 min', minutes: 45 },
  { label: '1 hr', minutes: 60 },
  { label: '90m', minutes: 90 },
];

export interface MeasureTypeMeta {
  id: HabitMeasureType;
  title: string;
  subtitle: string;
  detailSubtitle: string;
  icon: string;
  defaultUnit: string;
  defaultTarget: number;
  defaultComparator: GoalComparator;
}

export interface HabitPresetItem {
  id: string;
  group: 'Phone' | 'Body' | 'Sleep' | 'Mind' | 'Food & drink' | 'Money' | 'Home';
  title: string;
  subtitle: string;
  summaryMeta: string;
  icon: string;
  iconColor: string;
  categoryId: string;
  measureType: HabitMeasureType;
  targetValue: number;
  unit: string;
  comparator: GoalComparator;
  frequencyType?: FrequencyType;
  timeOfDay?: TimeOfDay;
  checklistSteps?: string[];
  keywords: string[];
}

export interface WizardCategoryOption {
  id: string;
  name: string;
  icon: string;
  color: string;
  bgTint: string;
}

export const WIZARD_STEPS: { key: WizardStepKey; label: string; headerTitle: string }[] = [
  { key: 'basics', label: 'Basics', headerTitle: 'Name your habit' },
  { key: 'measure', label: 'Measure', headerTitle: 'How to measure' },
  { key: 'schedule', label: 'Schedule', headerTitle: 'Set a schedule' },
  { key: 'review', label: 'Review', headerTitle: 'Final touches' },
];

export const DEFAULT_WIZARD_CATEGORIES: WizardCategoryOption[] = [
  { id: 'health', name: 'Health', icon: 'heart-outline', color: '#E11D48', bgTint: '#FFF1F2' },
  { id: 'fitness', name: 'Fitness', icon: 'barbell-outline', color: '#334155', bgTint: '#F1F5F9' },
  { id: 'mindfulness', name: 'Mindfulness', icon: 'body-outline', color: '#475569', bgTint: '#F1F5F9' },
  { id: 'sleep', name: 'Sleep', icon: 'moon-outline', color: '#4F46E5', bgTint: '#EEF2FF' },
  { id: 'productivity', name: 'Productivity', icon: 'disc-outline', color: '#0F172A', bgTint: '#F1F5F9' },
  { id: 'learning', name: 'Learning', icon: 'book-outline', color: '#0D9488', bgTint: '#F0FDFA' },
];

export const HABIT_MEASURE_TYPES: MeasureTypeMeta[] = [
  {
    id: 'yes_no',
    title: 'Yes / No',
    subtitle: 'Mark it done daily',
    detailSubtitle: 'Simple daily check-off',
    icon: 'checkmark-circle-outline',
    defaultUnit: 'day',
    defaultTarget: 1,
    defaultComparator: 'at_least',
  },
  {
    id: 'number',
    title: 'Number',
    subtitle: 'Reach a daily amount',
    detailSubtitle: 'Count or measure — hit a target',
    icon: 'grid-outline',
    defaultUnit: 'times',
    defaultTarget: 8,
    defaultComparator: 'at_least',
  },
  {
    id: 'duration',
    title: 'Duration',
    subtitle: 'Spend time on it',
    detailSubtitle: 'Track time spent on activity',
    icon: 'timer-outline',
    defaultUnit: 'min',
    defaultTarget: 30,
    defaultComparator: 'at_least',
  },
  {
    id: 'checklist',
    title: 'Checklist',
    subtitle: 'Tick off a few steps',
    detailSubtitle: 'Complete sub-steps every session',
    icon: 'list-outline',
    defaultUnit: 'steps',
    defaultTarget: 3,
    defaultComparator: 'at_least',
  },
  {
    id: 'limit',
    title: 'Limit',
    subtitle: 'Stay under an amount',
    detailSubtitle: 'Keep usage below your ceiling',
    icon: 'arrow-down-circle-outline',
    defaultUnit: 'min',
    defaultTarget: 60,
    defaultComparator: 'at_most',
  },
  {
    id: 'quit',
    title: 'Quit',
    subtitle: 'Stop it, log any slips',
    detailSubtitle: 'Build streak while tracking slips',
    icon: 'ban-outline',
    defaultUnit: 'slips',
    defaultTarget: 0,
    defaultComparator: 'at_most',
  },
  {
    id: 'counter',
    title: 'Counter',
    subtitle: 'Count it, no goal',
    detailSubtitle: 'Log occurrences freely each day',
    icon: 'calculator-outline',
    defaultUnit: 'times',
    defaultTarget: 1,
    defaultComparator: 'at_least',
  },
  {
    id: 'rating',
    title: 'Rating',
    subtitle: 'Rate it from 1 to 5',
    detailSubtitle: 'Daily check-in score from 1 to 5',
    icon: 'star-outline',
    defaultUnit: 'stars',
    defaultTarget: 4,
    defaultComparator: 'at_least',
  },
];

export const ALL_HABIT_PRESETS: HabitPresetItem[] = [
  // Phone
  {
    id: 'screen_time',
    group: 'Phone',
    title: 'Screen time',
    subtitle: 'Under 1h a day',
    summaryMeta: 'Under 1h a day · Limit',
    icon: 'phone-portrait-outline',
    iconColor: '#4F46E5',
    categoryId: 'productivity',
    measureType: 'limit',
    targetValue: 60,
    unit: 'min',
    comparator: 'at_most',
    keywords: ['screen', 'phone', 'mobile', 'social media', 'scroll'],
  },
  {
    id: 'phone_pickups',
    group: 'Phone',
    title: 'Phone pickups',
    subtitle: 'Under 50 a day',
    summaryMeta: 'Under 50 pickups · Limit',
    icon: 'notifications-off-outline',
    iconColor: '#3B82F6',
    categoryId: 'productivity',
    measureType: 'limit',
    targetValue: 50,
    unit: 'times',
    comparator: 'at_most',
    keywords: ['pickup', 'pickups', 'unlock', 'notifications'],
  },
  {
    id: 'stay_off_app',
    group: 'Phone',
    title: 'Stay off an app',
    subtitle: 'Every day',
    summaryMeta: 'Every day · Quit',
    icon: 'close-circle-outline',
    iconColor: '#EF4444',
    categoryId: 'productivity',
    measureType: 'quit',
    targetValue: 0,
    unit: 'slips',
    comparator: 'at_most',
    keywords: ['instagram', 'tiktok', 'youtube', 'doomscroll', 'social'],
  },
  // Body
  {
    id: 'steps',
    group: 'Body',
    title: 'Steps',
    subtitle: '10,000 a day',
    summaryMeta: '10,000 steps a day · Count',
    icon: 'footsteps-outline',
    iconColor: '#22C55E',
    categoryId: 'fitness',
    measureType: 'number',
    targetValue: 10000,
    unit: 'steps',
    comparator: 'at_least',
    keywords: ['step', 'walk', 'walking', '10k'],
  },
  {
    id: 'water',
    group: 'Body',
    title: 'Water',
    subtitle: '8 glasses a day',
    summaryMeta: '8 glasses a day · Count',
    icon: 'water-outline',
    iconColor: '#0284C7',
    categoryId: 'health',
    measureType: 'number',
    targetValue: 8,
    unit: 'glasses',
    comparator: 'at_least',
    timeOfDay: 'morning',
    keywords: ['water', 'hydrate', 'hydration', 'glass', 'drink'],
  },
  {
    id: 'workout',
    group: 'Body',
    title: 'Workout',
    subtitle: '30 min a day',
    summaryMeta: '30 min a day · Duration',
    icon: 'barbell-outline',
    iconColor: '#EAB308',
    categoryId: 'fitness',
    measureType: 'duration',
    targetValue: 30,
    unit: 'min',
    comparator: 'at_least',
    keywords: ['workout', 'gym', 'exercise', 'cardio', 'training', 'run'],
  },
  {
    id: 'pushups',
    group: 'Body',
    title: 'Push-ups',
    subtitle: '40 reps a day',
    summaryMeta: '40 reps a day · Count',
    icon: 'fitness-outline',
    iconColor: '#A855F7',
    categoryId: 'fitness',
    measureType: 'number',
    targetValue: 40,
    unit: 'reps',
    comparator: 'at_least',
    keywords: ['pushup', 'push-up', 'squat', 'rep', 'strength'],
  },
  {
    id: 'weigh_in',
    group: 'Body',
    title: 'Weigh-in',
    subtitle: 'Every morning',
    summaryMeta: 'Every morning · Yes / No',
    icon: 'scale-outline',
    iconColor: '#10B981',
    categoryId: 'health',
    measureType: 'yes_no',
    targetValue: 1,
    unit: 'day',
    comparator: 'at_least',
    timeOfDay: 'morning',
    keywords: ['weight', 'weigh', 'scale', 'kg', 'lb'],
  },
  // Sleep
  {
    id: 'sleep',
    group: 'Sleep',
    title: 'Sleep',
    subtitle: '8h a night',
    summaryMeta: '8h a night · Duration',
    icon: 'moon-outline',
    iconColor: '#6366F1',
    categoryId: 'sleep',
    measureType: 'duration',
    targetValue: 480,
    unit: 'min',
    comparator: 'at_least',
    timeOfDay: 'evening',
    keywords: ['sleep', 'nap', 'rest', 'hours'],
  },
  {
    id: 'bedtime',
    group: 'Sleep',
    title: 'Bedtime',
    subtitle: 'Every night',
    summaryMeta: 'Every night · Yes / No',
    icon: 'bed-outline',
    iconColor: '#EC4899',
    categoryId: 'sleep',
    measureType: 'yes_no',
    targetValue: 1,
    unit: 'day',
    comparator: 'at_least',
    timeOfDay: 'evening',
    keywords: ['bed', 'bedtime', 'wind down', 'night'],
  },
  // Mind
  {
    id: 'meditation',
    group: 'Mind',
    title: 'Meditation',
    subtitle: '10 min a day',
    summaryMeta: '10 min a day · Duration',
    icon: 'sparkles-outline',
    iconColor: '#8B5CF6',
    categoryId: 'mindfulness',
    measureType: 'duration',
    targetValue: 10,
    unit: 'min',
    comparator: 'at_least',
    keywords: ['meditat', 'breath', 'mindful', 'calm', 'zen'],
  },
  {
    id: 'reading',
    group: 'Mind',
    title: 'Reading',
    subtitle: '20 pages a day',
    summaryMeta: '20 pages a day · Count',
    icon: 'book-outline',
    iconColor: '#D97706',
    categoryId: 'learning',
    measureType: 'number',
    targetValue: 20,
    unit: 'pages',
    comparator: 'at_least',
    keywords: ['read', 'book', 'pages', 'novel'],
  },
  {
    id: 'journal',
    group: 'Mind',
    title: 'Journal',
    subtitle: 'Every day',
    summaryMeta: 'Every day · Yes / No',
    icon: 'journal-outline',
    iconColor: '#E11D48',
    categoryId: 'mindfulness',
    measureType: 'yes_no',
    targetValue: 1,
    unit: 'day',
    comparator: 'at_least',
    keywords: ['journal', 'diary', 'write', 'gratitude', 'thoughts'],
  },
  {
    id: 'mood',
    group: 'Mind',
    title: 'Mood',
    subtitle: 'A daily check-in',
    summaryMeta: 'Rate 1 to 5 · Rating',
    icon: 'happy-outline',
    iconColor: '#F43F5E',
    categoryId: 'mindfulness',
    measureType: 'rating',
    targetValue: 4,
    unit: 'stars',
    comparator: 'at_least',
    keywords: ['mood', 'feeling', 'checkin', 'check-in', 'energy'],
  },
  {
    id: 'deep_work',
    group: 'Mind',
    title: 'Deep work',
    subtitle: '50 min a day',
    summaryMeta: '50 min a day · Duration',
    icon: 'bulb-outline',
    iconColor: '#059669',
    categoryId: 'productivity',
    measureType: 'duration',
    targetValue: 50,
    unit: 'min',
    comparator: 'at_least',
    keywords: ['deep work', 'focus', 'pomodoro', 'code', 'study'],
  },
  {
    id: 'learn_lang',
    group: 'Mind',
    title: 'Learn a language',
    subtitle: '15 min a day',
    summaryMeta: '15 min a day · Duration',
    icon: 'language-outline',
    iconColor: '#2563EB',
    categoryId: 'learning',
    measureType: 'duration',
    targetValue: 15,
    unit: 'min',
    comparator: 'at_least',
    keywords: ['language', 'spanish', 'english', 'tamil', 'duolingo', 'vocab'],
  },
  // Food & drink
  {
    id: 'caffeine',
    group: 'Food & drink',
    title: 'Caffeine',
    subtitle: 'Under 400 mg',
    summaryMeta: 'Under 400 mg · Limit',
    icon: 'cafe-outline',
    iconColor: '#D97706',
    categoryId: 'health',
    measureType: 'limit',
    targetValue: 400,
    unit: 'mg',
    comparator: 'at_most',
    keywords: ['caffeine', 'coffee', 'espresso', 'tea'],
  },
  {
    id: 'no_sugar',
    group: 'Food & drink',
    title: 'No sugar',
    subtitle: 'Every day',
    summaryMeta: 'Every day · Quit',
    icon: 'nutrition-outline',
    iconColor: '#E11D48',
    categoryId: 'health',
    measureType: 'quit',
    targetValue: 0,
    unit: 'slips',
    comparator: 'at_most',
    keywords: ['sugar', 'sweet', 'dessert', 'soda', 'junk'],
  },
  {
    id: 'calories',
    group: 'Food & drink',
    title: 'Calories',
    subtitle: 'Under 2,000 kcal',
    summaryMeta: 'Under 2,000 kcal · Limit',
    icon: 'flame-outline',
    iconColor: '#EA580C',
    categoryId: 'health',
    measureType: 'limit',
    targetValue: 2000,
    unit: 'kcal',
    comparator: 'at_most',
    keywords: ['calorie', 'kcal', 'diet', 'food'],
  },
  {
    id: 'alcohol_free',
    group: 'Food & drink',
    title: 'Alcohol-free',
    subtitle: 'Every day',
    summaryMeta: 'Every day · Quit',
    icon: 'wine-outline',
    iconColor: '#2563EB',
    categoryId: 'health',
    measureType: 'quit',
    targetValue: 0,
    unit: 'slips',
    comparator: 'at_most',
    keywords: ['alcohol', 'beer', 'wine', 'sober'],
  },
  {
    id: 'fruit_veg',
    group: 'Food & drink',
    title: 'Fruit & veg',
    subtitle: '5 a day',
    summaryMeta: '5 servings a day · Count',
    icon: 'leaf-outline',
    iconColor: '#16A34A',
    categoryId: 'health',
    measureType: 'number',
    targetValue: 5,
    unit: 'times',
    comparator: 'at_least',
    keywords: ['fruit', 'veg', 'salad', 'greens', 'eat'],
  },
  // Money
  {
    id: 'spending',
    group: 'Money',
    title: 'Spending',
    subtitle: 'Set your budget',
    summaryMeta: 'Budget cap · Limit',
    icon: 'wallet-outline',
    iconColor: '#0D9488',
    categoryId: 'productivity',
    measureType: 'limit',
    targetValue: 50,
    unit: '$',
    comparator: 'at_most',
    keywords: ['spend', 'budget', 'money', 'expense'],
  },
  {
    id: 'no_spend',
    group: 'Money',
    title: 'No-spend day',
    subtitle: 'Every day',
    summaryMeta: 'Every day · Yes / No',
    icon: 'cash-outline',
    iconColor: '#F59E0B',
    categoryId: 'productivity',
    measureType: 'yes_no',
    targetValue: 1,
    unit: 'day',
    comparator: 'at_least',
    keywords: ['no-spend', 'save', 'saving'],
  },
  // Home
  {
    id: 'skincare',
    group: 'Home',
    title: 'Skincare',
    subtitle: '3 steps',
    summaryMeta: '3 steps · Checklist',
    icon: 'rose-outline',
    iconColor: '#EC4899',
    categoryId: 'health',
    measureType: 'checklist',
    targetValue: 3,
    unit: 'steps',
    comparator: 'at_least',
    checklistSteps: ['Cleanser', 'Moisturizer', 'Sunscreen'],
    keywords: ['skin', 'skincare', 'face', 'wash'],
  },
  {
    id: 'water_plants',
    group: 'Home',
    title: 'Water plants',
    subtitle: 'Every 3 days',
    summaryMeta: 'Every 3 days · Yes / No',
    icon: 'flower-outline',
    iconColor: '#16A34A',
    categoryId: 'mindfulness',
    measureType: 'yes_no',
    targetValue: 1,
    unit: 'day',
    comparator: 'at_least',
    keywords: ['plant', 'garden', 'flower'],
  },
  {
    id: 'tidy_up',
    group: 'Home',
    title: 'Tidy up',
    subtitle: '10 min a day',
    summaryMeta: '10 min a day · Duration',
    icon: 'home-outline',
    iconColor: '#0EA5E9',
    categoryId: 'productivity',
    measureType: 'duration',
    targetValue: 10,
    unit: 'min',
    comparator: 'at_least',
    keywords: ['tidy', 'clean', 'room', 'desk', 'organize'],
  },
];

export const FEATURED_PRESET_IDS = ['screen_time', 'steps', 'mood', 'caffeine'];

export const MEASURED_IN_GROUPS: {
  label: string;
  icon: string;
  units: string[];
}[] = [
  { label: 'COUNT', icon: 'grid-outline', units: ['times', 'steps', 'pages', 'glasses', 'reps'] },
  { label: 'MONEY', icon: 'cash-outline', units: ['$'] },
  { label: 'ENERGY', icon: 'flame-outline', units: ['kcal'] },
  { label: 'INTAKE', icon: 'water-outline', units: ['ml', 'mg', 'g'] },
  { label: 'DISTANCE', icon: 'walk-outline', units: ['km', 'mi'] },
  { label: 'DATA', icon: 'cellular-outline', units: ['MB', 'GB'] },
];

export const QUICK_DURATION_PRESETS: { label: string; minutes: number }[] = [
  { label: '5 min', minutes: 5 },
  { label: '10 min', minutes: 10 },
  { label: '15 min', minutes: 15 },
  { label: '20 min', minutes: 20 },
  { label: '30 min', minutes: 30 },
  { label: '45 min', minutes: 45 },
  { label: '1 hr', minutes: 60 },
  { label: '90m', minutes: 90 },
];

export function formatMinutesCompact(totalMins: number): string {
  const m = Math.max(0, Math.round(totalMins));
  if (m === 0) return '0m';
  const hrs = Math.floor(m / 60);
  const rem = m % 60;
  if (hrs === 0) return `${rem}m`;
  if (rem === 0) return `${hrs}h`;
  return `${hrs}h ${rem}m`;
}

export type ReminderTriggerType = 'fixed' | 'conditional' | 'smart';
export type ReminderAlertType = 'notification' | 'silent' | 'alarm' | 'none';

export interface HabitReminderConfig {
  id: string;
  startHour12: number;
  startMinute: number;
  startAmPm: 'AM' | 'PM';
  endHour12: number;
  endMinute: number;
  endAmPm: 'AM' | 'PM';
  trigger: ReminderTriggerType;
  alert: ReminderAlertType;
  durationMinutes: number; // 0 = None
  contextLabel?: string;
}

export const REMINDER_TRIGGER_OPTIONS: {
  id: ReminderTriggerType;
  title: string;
  subtitle: string;
  icon: string;
}[] = [
  { id: 'fixed', title: 'Fixed', subtitle: 'At this time, every scheduled day', icon: 'time-outline' },
  { id: 'conditional', title: 'Conditional', subtitle: 'Only when a condition is met', icon: 'analytics-outline' },
  { id: 'smart', title: 'Smart', subtitle: 'Before the time you usually do it', icon: 'sparkles-outline' },
];

export const REMINDER_ALERT_OPTIONS: {
  id: ReminderAlertType;
  title: string;
  subtitle: string;
  icon: string;
}[] = [
  { id: 'notification', title: 'Notification', subtitle: 'Banner + soft buzz', icon: 'notifications-outline' },
  { id: 'silent', title: 'Silent', subtitle: 'No sound, no vibration', icon: 'notifications-off-outline' },
  { id: 'alarm', title: 'Alarm', subtitle: 'Full alarm with sound', icon: 'alarm-outline' },
  { id: 'none', title: 'No alert', subtitle: 'Only on your calendar', icon: 'calendar-outline' },
];

export const REMINDER_DURATION_OPTIONS: { label: string; minutes: number }[] = [
  { label: 'None', minutes: 0 },
  { label: '5 min', minutes: 5 },
  { label: '10 min', minutes: 10 },
  { label: '15 min', minutes: 15 },
  { label: '30 min', minutes: 30 },
  { label: '45 min', minutes: 45 },
  { label: '1 hr', minutes: 60 },
  { label: '1 hr 30 min', minutes: 90 },
  { label: '2 hr', minutes: 120 },
];

export const REVIEW_QUICK_ICONS: string[] = [
  'water-outline',
  'moon-outline',
  'barbell-outline',
  'bicycle-outline',
  'restaurant-outline',
  'book-outline',
  'clipboard-outline',
  'briefcase-outline',
  'body-outline',
  'walk-outline',
  'cafe-outline',
];

export const EXTRA_HABIT_ICONS: string[] = [
  'water-outline', 'moon-outline', 'barbell-outline', 'bicycle-outline', 'restaurant-outline', 'book-outline',
  'clipboard-outline', 'briefcase-outline', 'body-outline', 'walk-outline', 'cafe-outline', 'heart-outline',
  'sparkles-outline', 'sunny-outline', 'leaf-outline', 'flame-outline', 'musical-notes-outline', 'brush-outline',
  'code-slash-outline', 'wallet-outline', 'bed-outline', 'timer-outline', 'bulb-outline', 'happy-outline',
];

export interface IconCategorySection {
  id: string;
  label: string;
  icons: string[];
}

export const CATEGORIZED_ICON_SECTIONS: IconCategorySection[] = [
  {
    id: 'popular',
    label: 'Popular',
    icons: [
      'water-outline', 'moon-outline', 'barbell-outline', 'walk-outline', 'restaurant-outline',
      'book-outline', 'clipboard-outline', 'briefcase-outline', 'body-outline', 'bicycle-outline',
      'cafe-outline', 'alarm-outline', 'wallet-outline', 'heart-outline', 'sparkles-outline',
      'flame-outline', 'musical-notes-outline', 'leaf-outline', 'paw-outline', 'ban-outline',
      'sunny-outline', 'bulb-outline', 'medkit-outline', 'trophy-outline', 'airplane-outline',
      'umbrella-outline', 'card-outline', 'call-outline', 'camera-outline', 'timer-outline',
    ],
  },
  {
    id: 'health_fitness',
    label: 'Health & Fitness',
    icons: [
      'body-outline', 'bandage-outline', 'bicycle-outline', 'walk-outline', 'barbell-outline',
      'fitness-outline', 'heart-outline', 'heart-circle-outline', 'heart-half-outline', 'pulse-outline',
      'medkit-outline', 'medical-outline', 'thermometer-outline', 'footsteps-outline', 'accessibility-outline',
      'basketball-outline', 'football-outline', 'tennisball-outline', 'baseball-outline', 'bowling-ball-outline',
      'golf-outline', 'american-football-outline', 'stopwatch-outline', 'timer-outline', 'speedometer-outline',
      'scale-outline', 'trophy-outline', 'medal-outline', 'ribbon-outline', 'flame-outline',
      'shield-checkmark-outline', 'nutrition-outline', 'water-outline', 'flash-outline', 'eye-outline',
    ],
  },
  {
    id: 'food_drink',
    label: 'Food & Drink',
    icons: [
      'water-outline', 'cafe-outline', 'restaurant-outline', 'fast-food-outline', 'pizza-outline',
      'ice-cream-outline', 'beer-outline', 'wine-outline', 'pint-outline', 'egg-outline',
      'fish-outline', 'nutrition-outline', 'leaf-outline', 'rose-outline', 'flower-outline',
      'basket-outline', 'cart-outline', 'storefront-outline', 'flame-outline', 'snow-outline',
      'beaker-outline', 'flask-outline', 'gift-outline', 'bag-handle-outline', 'bonfire-outline',
    ],
  },
  {
    id: 'sleep_rest',
    label: 'Sleep & Rest',
    icons: [
      'bed-outline', 'moon-outline', 'cloudy-night-outline', 'partly-sunny-outline', 'cloudy-outline',
      'rainy-outline', 'thunderstorm-outline', 'snow-outline', 'sunny-outline', 'umbrella-outline',
      'alarm-outline', 'time-outline', 'hourglass-outline', 'battery-charging-outline', 'battery-full-outline',
      'battery-half-outline', 'notifications-off-outline', 'eye-off-outline', 'volume-mute-outline', 'planet-outline',
    ],
  },
  {
    id: 'mind_wellness',
    label: 'Mind & Wellness',
    icons: [
      'sparkles-outline', 'happy-outline', 'flower-outline', 'leaf-outline', 'heart-outline',
      'infinite-outline', 'prism-outline', 'compass-outline', 'rose-outline', 'earth-outline',
      'contrast-outline',
    ],
  },
  {
    id: 'productivity_work',
    label: 'Productivity & Work',
    icons: [
      'time-outline', 'document-text-outline', 'folder-open-outline', 'calendar-outline', 'alarm-outline',
      'checkmark-done-outline', 'checkbox-outline', 'bar-chart-outline', 'stats-chart-outline', 'briefcase-outline',
      'laptop-outline', 'desktop-outline', 'terminal-outline', 'code-slash-outline', 'code-working-outline',
      'git-branch-outline', 'git-commit-outline', 'layers-outline', 'grid-outline', 'list-outline',
      'pencil-outline', 'create-outline', 'clipboard-outline', 'calendar-number-outline', 'today-outline',
      'mail-outline', 'send-outline', 'call-outline', 'chatbubbles-outline', 'build-outline',
      'construct-outline', 'hammer-outline', 'cog-outline', 'options-outline', 'rocket-outline',
      'flag-outline', 'pin-outline', 'bookmark-outline', 'albums-outline', 'archive-outline',
    ],
  },
  {
    id: 'learning',
    label: 'Learning',
    icons: [
      'book-outline', 'library-outline', 'journal-outline', 'reader-outline', 'newspaper-outline',
      'school-outline', 'bulb-outline', 'telescope-outline', 'language-outline', 'globe-outline',
      'easel-outline', 'brush-outline', 'color-palette-outline', 'color-wand-outline', 'musical-note-outline',
      'musical-notes-outline', 'headset-outline', 'mic-outline', 'film-outline', 'game-controller-outline',
      'extension-puzzle-outline', 'dice-outline', 'glasses-outline', 'document-outline', 'bookmarks-outline',
    ],
  },
  {
    id: 'finance_lifestyle',
    label: 'Finance & Home',
    icons: [
      'wallet-outline', 'cash-outline', 'card-outline', 'receipt-outline', 'pricetag-outline',
      'trending-up-outline', 'pie-chart-outline', 'calculator-outline', 'home-outline', 'key-outline',
      'lock-closed-outline', 'car-outline', 'bus-outline', 'train-outline', 'boat-outline',
      'airplane-outline', 'map-outline', 'shirt-outline', 'bag-outline', 'people-outline',
    ],
  },
];

export const REVIEW_COLOR_SWATCHES: string[] = [
  '#0EA5E9',
  '#00C896',
  '#EF4444',
  '#F59E0B',
  '#C084FC',
  '#4F86F7',
  '#65C466',
];

export function formatReminderClock(h12: number, min: number, ampm: 'AM' | 'PM'): string {
  return `${h12}:${min.toString().padStart(2, '0')} ${ampm}`;
}

export function isSameReminderTime(
  a: Pick<HabitReminderConfig, 'startHour12' | 'startMinute' | 'startAmPm' | 'endHour12' | 'endMinute' | 'endAmPm'>,
  b: Pick<HabitReminderConfig, 'startHour12' | 'startMinute' | 'startAmPm' | 'endHour12' | 'endMinute' | 'endAmPm'>
): boolean {
  return (
    a.startHour12 === b.startHour12 &&
    a.startMinute === b.startMinute &&
    a.startAmPm === b.startAmPm &&
    a.endHour12 === b.endHour12 &&
    a.endMinute === b.endMinute &&
    a.endAmPm === b.endAmPm
  );
}

export function addMinutesToClock(
  h12: number,
  min: number,
  ampm: 'AM' | 'PM',
  addMins: number
): { hour12: number; minute: number; ampm: 'AM' | 'PM' } {
  let h24 = h12 % 12;
  if (ampm === 'PM') h24 += 12;
  const total = (h24 * 60 + min + Math.max(0, addMins) + 1440) % 1440;
  const nextH24 = Math.floor(total / 60);
  const nextMin = total % 60;
  const nextAmPm: 'AM' | 'PM' = nextH24 >= 12 ? 'PM' : 'AM';
  const nextH12 = nextH24 % 12 === 0 ? 12 : nextH24 % 12;
  return { hour12: nextH12, minute: nextMin, ampm: nextAmPm };
}

export function hsvToHex(h: number, s: number, v: number): string {
  const hue = ((h % 360) + 360) % 360;
  const sat = Math.max(0, Math.min(1, s));
  const val = Math.max(0, Math.min(1, v));
  const c = val * sat;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = val - c;
  let r = 0, g = 0, b = 0;
  if (hue < 60) { r = c; g = x; }
  else if (hue < 120) { r = x; g = c; }
  else if (hue < 180) { g = c; b = x; }
  else if (hue < 240) { g = x; b = c; }
  else if (hue < 300) { r = x; b = c; }
  else { r = c; b = x; }
  const toHex = (n: number) => Math.round((n + m) * 255).toString(16).padStart(2, '0').toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function hexToHsv(hex: string): { h: number; s: number; v: number } | null {
  const clean = hex.replace('#', '').trim();
  if (!/^[0-9A-Fa-f]{6}$/.test(clean)) return null;
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  const s = max === 0 ? 0 : d / max;
  return { h, s, v: max };
}

/**
 * Matches typed title + description to the single closest habit preset.
 */
export function matchBestHabitPreset(title: string, description: string): HabitPresetItem | null {
  const hay = `${title} ${description}`.trim().toLowerCase();
  if (!hay) return ALL_HABIT_PRESETS.find((p) => p.id === 'water') || null;
  for (const preset of ALL_HABIT_PRESETS) {
    if (preset.keywords.some((kw) => hay.includes(kw))) {
      return preset;
    }
  }
  return null;
}
