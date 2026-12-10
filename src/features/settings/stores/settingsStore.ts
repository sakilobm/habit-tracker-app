import { create } from 'zustand';
import { initializeDatabase } from '../../../services/db/database';
import { settingsRepository } from '../../../services/db/settingsRepository';
import { APP_FONT_IDS, AppFontId } from '../../../theme/typography';

export type ColorMode = 'light' | 'dark' | 'system';
export type AccentColorKey = 'purple' | 'teal' | 'coral' | 'amber' | 'pink' | 'blue';
export type BackgroundPatternType = 'lines' | 'grid' | 'dots';
export type HomeCardStyle =
  | 'classic'
  | 'liquid_glass'
  | 'aurora'
  | 'halo'
  | 'crystal'
  | 'frost'
  | 'tinted'
  | 'glow'
  | 'ribbon'
  | 'chips'
  | 'outline'
  | 'compact'
  | 'minimal';
export type HeaderCollapseMode = 'liquid' | 'drop' | 'notch';
export type NavBarStyle = 'notch' | 'liquid_glass' | 'flat';
export type NavBarCurve = 'straight' | 'dip' | 'rise';
export type NavBarCorners = 'square' | 'rounded' | 'extra_round';
export type FirstDayOfWeek =
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'
  | 'sunday';
export type StatsCardStyleId =
  | 'dots'
  | 'classic'
  | 'spotlight'
  | 'tiles'
  | 'split'
  | 'minimal'
  | 'rings'
  | 'arc'
  | 'halo'
  | 'week'
  | 'wave'
  | 'heatmap'
  | 'pace'
  | 'coach'
  | 'medals'
  | 'scorecard';
export type StatsCardWidth = 'full_width' | 'inset';
export type StatsCardCorners = 'wrapped' | 'rounded' | 'flat';

export type WeeklyReportMode = 'remind' | 'generate' | 'off';
export type WeeklyReportDay = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';

export interface ConnectedAppsState {
  healthConnect: boolean;
  usageAccess: boolean;
  location: boolean;
}

export interface HabitCategoryItem {
  id: string;
  name: string;
  description?: string;
  icon: string;
  color: string;
  bgTint: string;
  archived?: boolean;
}

export interface HabitChallengeItem {
  id: string;
  title: string;
  reason?: string;
  who: 'Just me' | 'Friends & Family';
  habitIds: string[];
  lengthDays: number; // 0 = Ongoing
  completedDays: number;
  completedDates?: string[]; // YYYY-MM-DD days where all challenge habits finished
  status?: 'active' | 'ended';
  inviteCode: string;
  createdAt: string;
}

export interface AccentDefinition {
  key: AccentColorKey;
  label: string;
  primary: string;
  deep: string;
  soft: string;
  tint: string;
}

export const ACCENT_PALETTES: Record<AccentColorKey, AccentDefinition> = {
  purple: { key: 'purple', label: 'Purple', primary: '#7C83FD', deep: '#5660E8', soft: '#D5DCFA', tint: '#EEF0FE' },
  teal: { key: 'teal', label: 'Teal', primary: '#0D7C66', deep: '#065F46', soft: '#CCFBF1', tint: '#ECFDF5' },
  coral: { key: 'coral', label: 'Coral', primary: '#DC2646', deep: '#B91C3C', soft: '#FFE4E6', tint: '#FFF1F2' },
  amber: { key: 'amber', label: 'Amber', primary: '#B45309', deep: '#92400E', soft: '#FEF3C7', tint: '#FFFBEB' },
  pink: { key: 'pink', label: 'Pink', primary: '#A235CE', deep: '#86198F', soft: '#FAE8FF', tint: '#FDF4FF' },
  blue: { key: 'blue', label: 'Blue', primary: '#1D63D8', deep: '#1E40AF', soft: '#DBEAFE', tint: '#EFF6FF' },
};

export const CORNER_RADIUS_LABELS = ['Sharp', 'Crisp', 'Balanced', 'Smooth', 'Soft', 'Round', 'Pill'] as const;
export const CORNER_RADIUS_VALUES = [4, 8, 14, 20, 24, 28, 32] as const;

export interface AppSettingsData {
  // Profile
  fullName: string;
  email: string;
  birthday: string;
  gender: string;
  location: string;
  photoUri: string;
  // Appearance
  colorMode: ColorMode;
  accentColor: AccentColorKey;
  appFont: AppFontId;
  backgroundPattern: BackgroundPatternType;
  cornerRadiusLevel: number; // 0..6 (3 = Smooth)
  // Home screen
  cardStyle: HomeCardStyle;
  showDescriptions: boolean;
  statsCardMode: 'dots' | 'ring';
  statsCardStyles: StatsCardStyleId[];
  statsCardWidth: StatsCardWidth;
  statsCardCorners: StatsCardCorners;
  statsVisibleCards: Record<string, boolean>;
  statsCardOrder: string[];
  headerCollapse: HeaderCollapseMode;
  // Nav bar
  navBarStyle: NavBarStyle;
  navBarCurve: NavBarCurve;
  navBarCorners: NavBarCorners;
  // Days & streaks
  firstDayOfWeek: FirstDayOfWeek;
  calendarStartHour: number; // 0..23
  calendarEndHour: number;   // 1..24
  calendarHours: string;
  streakProtection: boolean;
  // Account & sync
  cloudSyncEnabled: boolean;
  lastSyncedLabel: string;
  hapticsEnabled: boolean;
  morningReminderEnabled: boolean;
  eveningReminderEnabled: boolean;
  appLockEnabled: boolean;
  language: string;
  // Reminders & Notifications
  allowNotifications: boolean;
  defaultNotificationSound: string;
  morningNotificationTime: string;
  afternoonNotificationTime: string;
  eveningNotificationTime: string;
  dailyCheckInEnabled: boolean;
  dailyCheckInPeriod: 'morning' | 'afternoon' | 'evening' | 'custom';
  milestoneReachedEnabled: boolean;
  friendlyActivityEnabled: boolean;
  commentsReactionsEnabled: boolean;
  challengesBadgesEnabled: boolean;
  // Categories, Challenges, Ordering & Reports
  habitCategories: HabitCategoryItem[];
  habitChallenges: HabitChallengeItem[];
  habitOrder: string[];
  weeklyReportMode: WeeklyReportMode;
  weeklyReportDay: WeeklyReportDay;
  weeklyReportTime: string;
  weeklyReflections: Record<string, string>;
  // Data, Security & Privacy
  connectedApps: ConnectedAppsState;
  biometricsEnabled: boolean;
  appPinEnabled: boolean;
  appPinCode: string;
  passwordLinked: boolean;
  shareUsageAnalytics: boolean;
  sendCrashReports: boolean;
}

const DEFAULT_SETTINGS: AppSettingsData = {
  fullName: 'Sakil obm',
  email: 'b.sakilobm@gmail.com',
  birthday: '',
  gender: 'Male',
  location: 'Asia/Kolkata',
  photoUri: '',
  colorMode: 'light',
  accentColor: 'purple',
  appFont: 'plus_jakarta',
  backgroundPattern: 'lines',
  cornerRadiusLevel: 3,
  cardStyle: 'classic',
  showDescriptions: false,
  statsCardMode: 'dots',
  statsCardStyles: ['dots'],
  statsCardWidth: 'full_width',
  statsCardCorners: 'wrapped',
  statsVisibleCards: {},
  statsCardOrder: [],
  headerCollapse: 'drop',
  navBarStyle: 'flat',
  navBarCurve: 'dip',
  navBarCorners: 'rounded',
  firstDayOfWeek: 'monday',
  calendarStartHour: 6,
  calendarEndHour: 22,
  calendarHours: '6:00 AM – 10:00 PM',
  streakProtection: true,
  cloudSyncEnabled: true,
  lastSyncedLabel: 'Synced with cloud 7 days ago',
  hapticsEnabled: true,
  morningReminderEnabled: true,
  eveningReminderEnabled: false,
  appLockEnabled: false,
  language: 'English (US)',
  allowNotifications: true,
  defaultNotificationSound: 'Chime',
  morningNotificationTime: '8:00 AM',
  afternoonNotificationTime: '2:00 PM',
  eveningNotificationTime: '8:00 PM',
  dailyCheckInEnabled: true,
  dailyCheckInPeriod: 'evening',
  milestoneReachedEnabled: true,
  friendlyActivityEnabled: true,
  commentsReactionsEnabled: true,
  challengesBadgesEnabled: true,
  habitCategories: [],
  habitChallenges: [],
  habitOrder: [],
  weeklyReportMode: 'remind',
  weeklyReportDay: 'Sun',
  weeklyReportTime: '6:00 PM',
  weeklyReflections: {},
  connectedApps: {
    healthConnect: false,
    usageAccess: false,
    location: false,
  },
  biometricsEnabled: false,
  appPinEnabled: false,
  appPinCode: '',
  passwordLinked: false,
  shareUsageAnalytics: true,
  sendCrashReports: true,
};

interface SettingsStoreState extends AppSettingsData {
  isHydrated: boolean;
  hydrateSettings: () => Promise<void>;
  updateSetting: <K extends keyof AppSettingsData>(key: K, value: AppSettingsData[K]) => void;
  updateSettingsMany: (patch: Partial<AppSettingsData>) => void;
  updateProfile: (patch: Pick<AppSettingsData, 'fullName' | 'birthday' | 'gender' | 'location' | 'photoUri'>) => void;
}

function serializeSetting(value: unknown): string {
  return JSON.stringify(value);
}

function parseSettings(raw: Record<string, string>): Partial<AppSettingsData> {
  const parsed: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (k in DEFAULT_SETTINGS) {
      try {
        parsed[k] = JSON.parse(v);
      } catch {
        parsed[k] = v;
      }
    }
  }
  if (parsed.headerCollapse === 'pin') parsed.headerCollapse = 'drop';
  if (parsed.navBarStyle === 'floating') parsed.navBarStyle = 'liquid_glass';
  if (parsed.navBarCurve === 'flat') parsed.navBarCurve = 'straight';
  if (!Array.isArray(parsed.statsCardStyles) || parsed.statsCardStyles.length === 0) {
    parsed.statsCardStyles = parsed.statsCardMode === 'ring' ? ['classic'] : ['dots'];
  }
  if (!Array.isArray(parsed.habitCategories)) parsed.habitCategories = [];
  if (!Array.isArray(parsed.habitChallenges)) parsed.habitChallenges = [];
  if (!Array.isArray(parsed.habitOrder)) parsed.habitOrder = [];
  if (!parsed.weeklyReflections || typeof parsed.weeklyReflections !== 'object' || Array.isArray(parsed.weeklyReflections)) {
    parsed.weeklyReflections = {};
  }
  if (!parsed.connectedApps || typeof parsed.connectedApps !== 'object') {
    parsed.connectedApps = { ...DEFAULT_SETTINGS.connectedApps };
  }
  if (typeof parsed.appFont !== 'string' || !APP_FONT_IDS.has(parsed.appFont)) {
    parsed.appFont = DEFAULT_SETTINGS.appFont;
  }
  if (!parsed.statsVisibleCards || typeof parsed.statsVisibleCards !== 'object' || Array.isArray(parsed.statsVisibleCards)) {
    parsed.statsVisibleCards = {};
  }
  if (!Array.isArray(parsed.statsCardOrder)) {
    parsed.statsCardOrder = [];
  }
  return parsed as Partial<AppSettingsData>;
}

/** Shared stable sorter honoring user's custom Habit Order */
export function sortHabitsByOrder<T extends { id: string }>(items: T[], habitOrder: string[]): T[] {
  if (!habitOrder || habitOrder.length === 0) return items;
  const rankMap = new Map<string, number>();
  habitOrder.forEach((id, idx) => rankMap.set(id, idx));
  return [...items].sort((a, b) => {
    const rA = rankMap.has(a.id) ? rankMap.get(a.id)! : Number.MAX_SAFE_INTEGER;
    const rB = rankMap.has(b.id) ? rankMap.get(b.id)! : Number.MAX_SAFE_INTEGER;
    return rA - rB;
  });
}

/**
 * Global Persistent App Settings & Theme Store
 */
export const useSettingsStore = create<SettingsStoreState>((set, get) => ({
  ...DEFAULT_SETTINGS,
  isHydrated: false,

  hydrateSettings: async () => {
    if (get().isHydrated) return;
    try {
      await initializeDatabase();
      const raw = settingsRepository.getAll();
      const hydrated = parseSettings(raw);
      set({ ...hydrated, isHydrated: true });
    } catch {
      set({ isHydrated: true });
    }
  },

  updateSetting: (key, value) => {
    set({ [key]: value } as Partial<SettingsStoreState>);
    requestAnimationFrame(() => {
      void settingsRepository.setAsync(key, serializeSetting(value)).catch(() => {
        // Non-fatal fallback in memory
      });
    });
  },

  updateSettingsMany: (patch) => {
    set(patch as Partial<SettingsStoreState>);
    const serialized: Record<string, string> = {};
    for (const [k, v] of Object.entries(patch)) {
      serialized[k] = serializeSetting(v);
    }
    requestAnimationFrame(() => {
      void settingsRepository.setManyAsync(serialized).catch(() => {
        // Non-fatal fallback in memory
      });
    });
  },

  updateProfile: (patch) => {
    set(patch);
    const serialized: Record<string, string> = {};
    for (const [k, v] of Object.entries(patch)) {
      serialized[k] = serializeSetting(v);
    }
    requestAnimationFrame(() => {
      void settingsRepository.setManyAsync(serialized).catch(() => {
        // Non-fatal fallback in memory
      });
    });
  },
}));
