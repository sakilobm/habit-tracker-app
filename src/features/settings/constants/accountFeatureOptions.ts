import { Ionicons } from '@expo/vector-icons';
import { APP_INFO } from '../../../constants/appConfig';

export interface LanguageOption {
  code: string;
  label: string;
  nativeLabel: string;
  storedValue: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'US', label: 'English', nativeLabel: 'English', storedValue: 'English (US)' },
  { code: 'IN', label: 'Hindi', nativeLabel: 'हिन्दी', storedValue: 'Hindi' },
  { code: 'ES', label: 'Spanish', nativeLabel: 'Español', storedValue: 'Spanish' },
  { code: 'SA', label: 'Arabic', nativeLabel: 'العربية', storedValue: 'Arabic' },
  { code: 'BD', label: 'Bengali', nativeLabel: 'বাংলা', storedValue: 'Bengali' },
];

export type ReminderPeriodKey = 'morning' | 'afternoon' | 'evening' | 'custom';

export const REMINDER_SOUND_OPTIONS = ['Chime', 'Bell', 'Ripple', 'Breeze', 'Silent'] as const;

export const REMINDER_TIME_PRESETS: Record<'morning' | 'afternoon' | 'evening', string[]> = {
  morning: ['6:30 AM', '7:00 AM', '8:00 AM', '9:00 AM'],
  afternoon: ['12:30 PM', '1:30 PM', '2:00 PM', '3:30 PM'],
  evening: ['6:30 PM', '7:30 PM', '8:00 PM', '9:30 PM'],
};

export interface PopularCategoryPreset {
  id: string;
  name: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  bgTint: string;
}

/** Ordered 12 preset categories matching Reference Popular Categories sheet */
export const POPULAR_CATEGORIES: PopularCategoryPreset[] = [
  { id: 'health', name: 'Health', description: 'Check-ups, water, and feeling yo...', icon: 'heart-outline', color: '#E11D48', bgTint: '#FFE4E6' },
  { id: 'fitness', name: 'Fitness', description: 'Workouts, walks, and staying act...', icon: 'barbell-outline', color: '#0D9488', bgTint: '#CCFBF1' },
  { id: 'mindfulness', name: 'Mindfulness', description: 'Meditation, breathing, and calm ...', icon: 'body-outline', color: '#9333EA', bgTint: '#F3E8FF' },
  { id: 'sleep', name: 'Sleep', description: 'Wind-down rituals and a steady ...', icon: 'moon-outline', color: '#3B82F6', bgTint: '#DBEAFE' },
  { id: 'productivity', name: 'Productivity', description: 'Focus sessions and getting thin...', icon: 'disc-outline', color: '#6366F1', bgTint: '#E0E7FF' },
  { id: 'learning', name: 'Learning', description: 'Reading, courses, and new skills', icon: 'book-outline', color: '#D97706', bgTint: '#FEF3C7' },
  { id: 'nutrition', name: 'Nutrition', description: 'Eating well, one meal at a time', icon: 'nutrition-outline', color: '#65A30D', bgTint: '#ECFCCB' },
  { id: 'finance', name: 'Finance', description: 'Saving, budgeting, and mindful s...', icon: 'wallet-outline', color: '#059669', bgTint: '#D1FAE5' },
  { id: 'relationships', name: 'Relationships', description: 'Time with friends, family, and lov...', icon: 'people-outline', color: '#EA580C', bgTint: '#FFEDD5' },
  { id: 'home', name: 'Home', description: 'Chores, tidying, and a calm space', icon: 'home-outline', color: '#B45309', bgTint: '#FEF3C7' },
  { id: 'creativity', name: 'Creativity', description: 'Writing, drawing, music, and mak...', icon: 'color-palette-outline', color: '#DB2777', bgTint: '#FCE7F3' },
  { id: 'self_care', name: 'Self-care', description: 'Small rituals that recharge you', icon: 'sparkles-outline', color: '#CA8A04', bgTint: '#FEF9C3' },
];

export const CATEGORY_ICON_CHOICES: (keyof typeof Ionicons.glyphMap)[] = [
  'water-outline',
  'moon-outline',
  'barbell-outline',
  'walk-outline',
  'restaurant-outline',
  'book-outline',
  'clipboard-outline',
  'briefcase-outline',
  'body-outline',
  'footsteps-outline',
  'cafe-outline',
  'flame-outline',
];

export const CATEGORY_EXTRA_ICON_CHOICES: (keyof typeof Ionicons.glyphMap)[] = [
  'heart-outline',
  'leaf-outline',
  'musical-notes-outline',
  'cash-outline',
  'code-slash-outline',
  'bulb-outline',
];

export const CATEGORY_COLOR_CHOICES: { color: string; bgTint: string }[] = [
  { color: '#7C83FD', bgTint: '#EEF0FE' },
  { color: '#059669', bgTint: '#D1FAE5' },
  { color: '#F43F5E', bgTint: '#FFE4E6' },
  { color: '#F59E0B', bgTint: '#FEF3C7' },
  { color: '#C084FC', bgTint: '#F3E8FF' },
  { color: '#3B82F6', bgTint: '#DBEAFE' },
  { color: '#4ADE80', bgTint: '#DCFCE7' },
  { color: '#0D9488', bgTint: '#CCFBF1' },
  { color: '#EA580C', bgTint: '#FFEDD5' },
  { color: '#EC4899', bgTint: '#FCE7F3' },
  { color: '#6366F1', bgTint: '#E0E7FF' },
  { color: '#0F172A', bgTint: '#E2E8F0' },
];

export interface ChallengeLengthOption {
  days: number; // 0 = Ongoing
  label: string;
}

export const CHALLENGE_LENGTH_OPTIONS: ChallengeLengthOption[] = [
  { days: 7, label: '7 days' },
  { days: 21, label: '21 days' },
  { days: 30, label: '30 days' },
  { days: 0, label: 'Ongoing' },
];

export function formatChallengeLength(days: number): string {
  return days === 0 ? 'Ongoing' : `${days} days`;
}

export const CHALLENGE_AUDIENCE_OPTIONS = ['Just me', 'Friends & Family'] as const;

export function generateChallengeCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${APP_INFO.invitePrefix}${suffix}`;
}
