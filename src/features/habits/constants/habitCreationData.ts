import { FrequencyType, TimeOfDay } from '../../../types/habit';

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

export type GoalComparator = 'at_least' | 'exact' | 'at_most';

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
  { key: 'schedule', label: 'Schedule', headerTitle: 'Schedule' },
  { key: 'review', label: 'Review', headerTitle: 'Review habit' },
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
