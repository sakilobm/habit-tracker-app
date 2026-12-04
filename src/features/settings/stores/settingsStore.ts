import { create } from 'zustand';
import { initializeDatabase } from '../../../services/db/database';
import { settingsRepository } from '../../../services/db/settingsRepository';

export type ColorMode = 'light' | 'dark' | 'system';
export type AccentColorKey = 'purple' | 'teal' | 'coral' | 'amber' | 'pink' | 'blue';
export type BackgroundPatternType = 'lines' | 'grid' | 'dots';
export type HomeCardStyle = 'classic' | 'compact' | 'minimal';
export type HeaderCollapseMode = 'drop' | 'pin';
export type NavBarStyle = 'flat' | 'floating';
export type NavBarCurve = 'dip' | 'flat';
export type NavBarCorners = 'rounded' | 'square';
export type FirstDayOfWeek = 'monday' | 'sunday';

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
  backgroundPattern: BackgroundPatternType;
  cornerRadiusLevel: number; // 0..6 (3 = Smooth)
  // Home screen
  cardStyle: HomeCardStyle;
  showDescriptions: boolean;
  statsCardMode: 'dots' | 'ring';
  headerCollapse: HeaderCollapseMode;
  // Nav bar
  navBarStyle: NavBarStyle;
  navBarCurve: NavBarCurve;
  navBarCorners: NavBarCorners;
  // Days & streaks
  firstDayOfWeek: FirstDayOfWeek;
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
  backgroundPattern: 'lines',
  cornerRadiusLevel: 3,
  cardStyle: 'classic',
  showDescriptions: false,
  statsCardMode: 'dots',
  headerCollapse: 'drop',
  navBarStyle: 'flat',
  navBarCurve: 'dip',
  navBarCorners: 'rounded',
  firstDayOfWeek: 'monday',
  calendarHours: '6:00 AM – 10:00 PM',
  streakProtection: true,
  cloudSyncEnabled: true,
  lastSyncedLabel: 'Synced with cloud 7 days ago',
  hapticsEnabled: true,
  morningReminderEnabled: true,
  eveningReminderEnabled: false,
  appLockEnabled: false,
  language: 'English (US)',
};

interface SettingsStoreState extends AppSettingsData {
  isHydrated: boolean;
  hydrateSettings: () => Promise<void>;
  updateSetting: <K extends keyof AppSettingsData>(key: K, value: AppSettingsData[K]) => void;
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
  return parsed as Partial<AppSettingsData>;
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
