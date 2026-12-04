import { useCallback, useMemo } from 'react';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import {
  useSettingsStore,
  ACCENT_PALETTES,
  CORNER_RADIUS_LABELS,
  ColorMode,
  AccentColorKey,
  BackgroundPatternType,
  HomeCardStyle,
  HeaderCollapseMode,
  NavBarStyle,
  NavBarCurve,
  NavBarCorners,
  FirstDayOfWeek,
} from '../stores/settingsStore';

const CARD_STYLE_CYCLE: HomeCardStyle[] = ['classic', 'compact', 'minimal'];
const STATS_CARD_CYCLE: ('dots' | 'ring')[] = ['dots', 'ring'];
const HOURS_CYCLE = ['6:00 AM – 10:00 PM', '5:00 AM – 11:00 PM', '12:00 AM – 11:59 PM'];

function cap(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Headless Hook: Preferences, Colors & Style Screens
 * Uses fine-grained Zustand selectors so unrelated preference changes never re-render
 * background screens in the stack.
 */
export function usePreferencesScreen() {
  const router = useRouter();

  const colorMode = useSettingsStore((s) => s.colorMode);
  const accentColor = useSettingsStore((s) => s.accentColor);
  const backgroundPattern = useSettingsStore((s) => s.backgroundPattern);
  const cornerRadiusLevel = useSettingsStore((s) => s.cornerRadiusLevel);
  const cardStyle = useSettingsStore((s) => s.cardStyle);
  const showDescriptions = useSettingsStore((s) => s.showDescriptions);
  const statsCardMode = useSettingsStore((s) => s.statsCardMode);
  const headerCollapse = useSettingsStore((s) => s.headerCollapse);
  const navBarStyle = useSettingsStore((s) => s.navBarStyle);
  const navBarCurve = useSettingsStore((s) => s.navBarCurve);
  const navBarCorners = useSettingsStore((s) => s.navBarCorners);
  const firstDayOfWeek = useSettingsStore((s) => s.firstDayOfWeek);
  const calendarHours = useSettingsStore((s) => s.calendarHours);
  const streakProtection = useSettingsStore((s) => s.streakProtection);
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);

  const state = useMemo(
    () => ({
      colorMode,
      accentColor,
      backgroundPattern,
      cornerRadiusLevel,
      cardStyle,
      showDescriptions,
      statsCardMode,
      headerCollapse,
      navBarStyle,
      navBarCurve,
      navBarCorners,
      firstDayOfWeek,
      calendarHours,
      streakProtection,
    }),
    [
      colorMode,
      accentColor,
      backgroundPattern,
      cornerRadiusLevel,
      cardStyle,
      showDescriptions,
      statsCardMode,
      headerCollapse,
      navBarStyle,
      navBarCurve,
      navBarCorners,
      firstDayOfWeek,
      calendarHours,
      streakProtection,
    ]
  );

  const buzz = useCallback(() => {
    if (hapticsEnabled) void Haptics.selectionAsync();
  }, [hapticsEnabled]);

  const openColors = useCallback(() => {
    router.push('/settings/colors');
    buzz();
  }, [router, buzz]);

  const openStyle = useCallback(() => {
    router.push('/settings/style');
    buzz();
  }, [router, buzz]);

  const cycleCardStyle = useCallback(() => {
    buzz();
    const { updateSetting, cardStyle: current } = useSettingsStore.getState();
    const idx = CARD_STYLE_CYCLE.indexOf(current);
    updateSetting('cardStyle', CARD_STYLE_CYCLE[(idx + 1) % CARD_STYLE_CYCLE.length]);
  }, [buzz]);

  const cycleStatsCardMode = useCallback(() => {
    buzz();
    const { updateSetting, statsCardMode: current } = useSettingsStore.getState();
    const idx = STATS_CARD_CYCLE.indexOf(current);
    updateSetting('statsCardMode', STATS_CARD_CYCLE[(idx + 1) % STATS_CARD_CYCLE.length]);
  }, [buzz]);

  const toggleShowDescriptions = useCallback(
    (val: boolean) => {
      buzz();
      useSettingsStore.getState().updateSetting('showDescriptions', val);
    },
    [buzz]
  );

  const toggleHeaderCollapse = useCallback(() => {
    buzz();
    const { updateSetting, headerCollapse: current } = useSettingsStore.getState();
    const next: HeaderCollapseMode = current === 'drop' ? 'pin' : 'drop';
    updateSetting('headerCollapse', next);
  }, [buzz]);

  const toggleNavBarStyle = useCallback(() => {
    buzz();
    const { updateSetting, navBarStyle: current } = useSettingsStore.getState();
    const next: NavBarStyle = current === 'flat' ? 'floating' : 'flat';
    updateSetting('navBarStyle', next);
  }, [buzz]);

  const toggleNavBarCurve = useCallback(() => {
    buzz();
    const { updateSetting, navBarCurve: current } = useSettingsStore.getState();
    const next: NavBarCurve = current === 'dip' ? 'flat' : 'dip';
    updateSetting('navBarCurve', next);
  }, [buzz]);

  const toggleNavBarCorners = useCallback(() => {
    buzz();
    const { updateSetting, navBarCorners: current } = useSettingsStore.getState();
    const next: NavBarCorners = current === 'rounded' ? 'square' : 'rounded';
    updateSetting('navBarCorners', next);
  }, [buzz]);

  const toggleFirstDay = useCallback(() => {
    buzz();
    const { updateSetting, firstDayOfWeek: current } = useSettingsStore.getState();
    const next: FirstDayOfWeek = current === 'monday' ? 'sunday' : 'monday';
    updateSetting('firstDayOfWeek', next);
  }, [buzz]);

  const cycleCalendarHours = useCallback(() => {
    buzz();
    const { updateSetting, calendarHours: current } = useSettingsStore.getState();
    const idx = HOURS_CYCLE.indexOf(current);
    updateSetting('calendarHours', HOURS_CYCLE[(idx + 1) % HOURS_CYCLE.length]);
  }, [buzz]);

  const toggleStreakProtection = useCallback(
    (val: boolean) => {
      buzz();
      useSettingsStore.getState().updateSetting('streakProtection', val);
    },
    [buzz]
  );

  const selectColorMode = useCallback(
    (mode: ColorMode) => {
      buzz();
      useSettingsStore.getState().updateSetting('colorMode', mode);
    },
    [buzz]
  );

  const selectAccentColor = useCallback(
    (color: AccentColorKey) => {
      buzz();
      useSettingsStore.getState().updateSetting('accentColor', color);
    },
    [buzz]
  );

  const selectBackgroundPattern = useCallback(
    (pattern: BackgroundPatternType) => {
      buzz();
      useSettingsStore.getState().updateSetting('backgroundPattern', pattern);
    },
    [buzz]
  );

  const selectCornerRadiusLevel = useCallback(
    (level: number) => {
      if (level !== cornerRadiusLevel) {
        buzz();
        useSettingsStore.getState().updateSetting('cornerRadiusLevel', level);
      }
    },
    [buzz, cornerRadiusLevel]
  );

  const colorsSummary = useMemo(
    () => `${cap(colorMode)} mode · ${ACCENT_PALETTES[accentColor].label}`,
    [colorMode, accentColor]
  );

  const styleSummary = useMemo(() => {
    const patternLabel =
      backgroundPattern === 'lines'
        ? 'Line pattern'
        : backgroundPattern === 'grid'
          ? 'Grid pattern'
          : 'Dot pattern';
    const radiusLabel = CORNER_RADIUS_LABELS[cornerRadiusLevel] || 'Smooth';
    return `${patternLabel} · ${radiusLabel} corners`;
  }, [backgroundPattern, cornerRadiusLevel]);

  return {
    state,
    colorsSummary,
    styleSummary,
    cardStyleLabel: cap(cardStyle),
    headerCollapseLabel: cap(headerCollapse),
    navBarStyleLabel: cap(navBarStyle),
    navBarCurveLabel: cap(navBarCurve),
    navBarCornersLabel: cap(navBarCorners),
    firstDayLabel: cap(firstDayOfWeek),
    statsCardSummary: statsCardMode === 'dots' ? 'Dots · Full width, wrapped' : 'Ring · Compact summary',
    openColors,
    openStyle,
    cycleCardStyle,
    cycleStatsCardMode,
    toggleShowDescriptions,
    toggleHeaderCollapse,
    toggleNavBarStyle,
    toggleNavBarCurve,
    toggleNavBarCorners,
    toggleFirstDay,
    cycleCalendarHours,
    toggleStreakProtection,
    selectColorMode,
    selectAccentColor,
    selectBackgroundPattern,
    selectCornerRadiusLevel,
  };
}
