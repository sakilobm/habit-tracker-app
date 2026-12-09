import { Ionicons } from '@expo/vector-icons';

export const HEALTH_CONNECT_METRICS = [
  'Steps',
  'Active Calories',
  'Total Calories',
  'Distance Walked',
  'Sleep Duration',
  'Deep Sleep',
  'REM Sleep',
  'Resting Heart Rate',
  'Heart Rate',
  'Hydration (Water)',
  'Exercise Sessions',
  'Running Distance',
  'Cycling Distance',
  'Floors Climbed',
  'Mindfulness Minutes',
  'Body Weight',
  'VO2 Max',
  'Blood Oxygen',
  'Respiratory Rate',
] as const;

export const USAGE_ACCESS_METRICS = [
  'Total Screen Time',
  'App Focus Duration',
  'Daily Phone Unlocks',
  'Social App Limit',
] as const;

export const LOCATION_METRICS = [
  'Home Arrivals',
  'Gym Visits',
  'Work Time on Site',
  'Saved Place Departures',
] as const;

export type HelpCategoryTab = 'all' | 'getting_started' | 'habits' | 'tracking';

export interface HelpFaqArticle {
  id: string;
  category: Exclude<HelpCategoryTab, 'all'>;
  icon: keyof typeof Ionicons.glyphMap;
  question: string;
  answer: string;
}

export const HELP_FAQ_CATEGORIES: { key: HelpCategoryTab; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'getting_started', label: 'Getting started' },
  { key: 'habits', label: 'Habits' },
  { key: 'tracking', label: 'Tracking' },
];

export const HELP_FAQ_ARTICLES: HelpFaqArticle[] = [
  {
    id: 'first_habit',
    category: 'getting_started',
    icon: 'add-circle-outline',
    question: 'How do I create my first habit?',
    answer: 'Tap the center + button on the bottom navigation bar, choose a habit name, icon, category, time of day, and repeat schedule, then save.',
  },
  {
    id: 'what_is_discover',
    category: 'getting_started',
    icon: 'compass-outline',
    question: 'What is Discover?',
    answer: 'Discover gives you curated habit routines designed around sleep, focus, fitness, and mindfulness so you can add proven habits in one tap.',
  },
  {
    id: 'home_screen_checkoff',
    category: 'tracking',
    icon: 'phone-portrait-outline',
    question: 'Can I check off habits from my home screen?',
    answer: 'Yes. Tap any habit card or completion ring directly on the Home tab to mark it done or increment its daily target.',
  },
  {
    id: 'habit_types',
    category: 'habits',
    icon: 'grid-outline',
    question: 'What habit types are available?',
    answer: 'You can track simple check-in habits, multi-count targets (like cups of water), and timed routines categorized across any time of day.',
  },
  {
    id: 'repeat_days',
    category: 'habits',
    icon: 'repeat-outline',
    question: 'How do I set which days a habit repeats?',
    answer: 'Choose Everyday, Weekdays, Weekends, or Custom days while creating or editing a habit.',
  },
  {
    id: 'edit_delete_habit',
    category: 'habits',
    icon: 'pencil-outline',
    question: 'How do I edit or delete a habit?',
    answer: 'Tap a habit on Home to open its sheet, or archive/delete habits cleanly from the detail sheet and Archived Habits settings.',
  },
  {
    id: 'what_is_archiving',
    category: 'habits',
    icon: 'archive-outline',
    question: 'What does archiving do?',
    answer: 'Archiving pauses a habit and removes it from your daily Home list while keeping its complete streak and history safe in Archived Habits.',
  },
  {
    id: 'how_categories_work',
    category: 'habits',
    icon: 'folder-outline',
    question: 'How do categories work?',
    answer: 'Open Profile -> Habit Categories to create custom pastel icon groups or add popular categories so reports and stats group your habits neatly.',
  },
  {
    id: 'mark_complete',
    category: 'tracking',
    icon: 'checkmark-circle-outline',
    question: 'How do I mark a habit as complete?',
    answer: 'Tap the circular checkmark button on the right side of any habit card on Home to complete it with haptic feedback.',
  },
  {
    id: 'log_previous_day',
    category: 'tracking',
    icon: 'time-outline',
    question: 'Can I log a habit for a previous day?',
    answer: 'Yes! Select any previous date from the week calendar strip at the top of the Home screen and toggle your check-ins for that day.',
  },
  {
    id: 'skipped_days_streak',
    category: 'tracking',
    icon: 'calendar-clear-outline',
    question: 'Do skipped days break my streak?',
    answer: 'Days marked as skipped or non-scheduled rest days protect your momentum without wiping out your streak when Streak Protection is enabled.',
  },
  {
    id: 'habit_reminders',
    category: 'getting_started',
    icon: 'notifications-outline',
    question: 'How do I get reminders for a habit?',
    answer: 'Visit Profile -> Reminders & Notifications to configure morning, afternoon, and evening schedules and customize sound preferences.',
  },
  {
    id: 'not_receiving_notifs',
    category: 'getting_started',
    icon: 'notifications-off-outline',
    question: 'I am not receiving notifications.',
    answer: 'Ensure Allow Notifications is switched on inside Reminders & Notifications and verify Android system notification permissions are granted.',
  },
  {
    id: 'reminder_sound',
    category: 'getting_started',
    icon: 'volume-medium-outline',
    question: 'Can I change the reminder sound?',
    answer: 'Yes, choose between Chime, Bell, Ripple, Breeze, or Silent inside Profile -> Reminders & Notifications -> Notification Sound.',
  },
  {
    id: 'see_progress',
    category: 'tracking',
    icon: 'trending-up-outline',
    question: 'Where can I see my progress?',
    answer: 'Open the Stats tab for per-habit 30-day dot & ring cards, or visit Profile -> Habit Reports for Weekly, 30-day, 12-month, and Custom breakdowns.',
  },
  {
    id: 'streaks_calculated',
    category: 'tracking',
    icon: 'flame-outline',
    question: 'How are streaks calculated?',
    answer: 'Your current streak counts consecutive scheduled days completed up to today. Your best run tracks the longest streak ever achieved for that habit.',
  },
  {
    id: 'work_offline',
    category: 'getting_started',
    icon: 'cloud-offline-outline',
    question: 'Does Routinr work offline?',
    answer: 'Yes! All habits, check-ins, categories, challenges, and reports are stored locally in an ultra-fast on-device SQLite database.',
  },
  {
    id: 'new_phone',
    category: 'getting_started',
    icon: 'phone-portrait-outline',
    question: 'How do I use Routinr on a new phone?',
    answer: 'Export a JSON backup from Profile -> Import or Export Data, save it safely, and choose "Choose backup file" on your new device to restore.',
  },
  {
    id: 'data_not_showing',
    category: 'tracking',
    icon: 'sync-outline',
    question: 'My data is not showing up.',
    answer: 'Check Profile -> Import or Export Data -> Your data to inspect live local database counts, or confirm you are viewing the right date on Home.',
  },
  {
    id: 'change_password',
    category: 'getting_started',
    icon: 'key-outline',
    question: 'How do I change my password?',
    answer: 'Open Profile -> Change Password / Set Password to create or update your password credential linked to your account.',
  },
  {
    id: 'lock_the_app',
    category: 'getting_started',
    icon: 'scan-outline',
    question: 'Can I lock the app?',
    answer: 'Yes! Enable Biometrics (Face ID / Fingerprint) or set a 4-digit App PIN inside Profile -> App Lock.',
  },
  {
    id: 'who_sees_habits',
    category: 'habits',
    icon: 'shield-outline',
    question: 'Who can see my habits?',
    answer: 'Only you. Your habit names, reflections, and daily logs stay strictly on your device unless you explicitly join a Friends & Family challenge.',
  },
];

export type FeedbackTypeKey = 'general' | 'feature' | 'bug' | 'appreciation';

export const FEEDBACK_TYPES: {
  key: FeedbackTypeKey;
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { key: 'general', title: 'General', subtitle: 'Anything on mind', icon: 'help-circle-outline' },
  { key: 'feature', title: 'Feature', subtitle: 'Suggest something', icon: 'star-outline' },
  { key: 'bug', title: 'Bug report', subtitle: "Something's broken", icon: 'warning-outline' },
  { key: 'appreciation', title: 'Appreciation', subtitle: 'Tell us what you love', icon: 'thumbs-up-outline' },
];

export const OPEN_SOURCE_LICENSES = [
  { name: 'React Native', version: '0.88.0', license: 'MIT' },
  { name: 'Expo SDK', version: '58.0.x', license: 'MIT' },
  { name: 'React Native Reanimated', version: '4.7.1', license: 'MIT' },
  { name: 'React Native Gesture Handler', version: '3.3.0', license: 'MIT' },
  { name: 'Zustand', version: '5.0.16', license: 'MIT' },
  { name: 'React Native SVG', version: '15.16.0', license: 'MIT' },
  { name: 'date-fns', version: '4.1.0', license: 'MIT' },
] as const;
