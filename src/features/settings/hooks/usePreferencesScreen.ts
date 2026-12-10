import { useCallback, useMemo, useState } from 'react';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { AppFontId, FONT_FAMILIES } from '../../../theme/typography';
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
import {
  CARD_STYLE_PRESETS,
  NAV_BAR_CORNERS_OPTIONS,
  NAV_BAR_STYLE_OPTIONS,
  PreferenceSheetType,
  STATS_CARD_CORNERS_OPTIONS,
  STATS_CARD_STYLES,
  STATS_CARD_WIDTH_OPTIONS,
  formatCalendarHoursRange,
} from '../constants/preferenceOptions';

const STATS_CARD_CYCLE: ('dots' | 'ring')[] = ['dots', 'ring'];

function cap(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Headless Hook: Preferences, Colors, Style & Calendar Hours Screens
 * Uses fine-grained Zustand selectors so unrelated preference changes never re-render
 * background screens in the stack.
 */
export function usePreferencesScreen() {
  const router = useRouter();
  const [activeSheet, setActiveSheet] = useState<PreferenceSheetType>(null);

  const colorMode = useSettingsStore((s) => s.colorMode);
  const accentColor = useSettingsStore((s) => s.accentColor);
  const appFont = useSettingsStore((s) => s.appFont);
  const backgroundPattern = useSettingsStore((s) => s.backgroundPattern);
  const cornerRadiusLevel = useSettingsStore((s) => s.cornerRadiusLevel);
  const cardStyle = useSettingsStore((s) => s.cardStyle);
  const showDescriptions = useSettingsStore((s) => s.showDescriptions);
  const statsCardStyles = useSettingsStore((s) => s.statsCardStyles);
  const statsCardWidth = useSettingsStore((s) => s.statsCardWidth);
  const statsCardCorners = useSettingsStore((s) => s.statsCardCorners);
  const headerCollapse = useSettingsStore((s) => s.headerCollapse);
  const navBarStyle = useSettingsStore((s) => s.navBarStyle);
  const navBarCurve = useSettingsStore((s) => s.navBarCurve);
  const navBarCorners = useSettingsStore((s) => s.navBarCorners);
  const firstDayOfWeek = useSettingsStore((s) => s.firstDayOfWeek);
  const calendarStartHour = useSettingsStore((s) => s.calendarStartHour);
  const calendarEndHour = useSettingsStore((s) => s.calendarEndHour);
  const calendarHours = useSettingsStore((s) => s.calendarHours);
  const streakProtection = useSettingsStore((s) => s.streakProtection);
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);

  const state = useMemo(
    () => ({
      colorMode,
      accentColor,
      appFont,
      backgroundPattern,
      cornerRadiusLevel,
      cardStyle,
      showDescriptions,
      statsCardStyles,
      statsCardWidth,
      statsCardCorners,
      headerCollapse,
      navBarStyle,
      navBarCurve,
      navBarCorners,
      firstDayOfWeek,
      calendarStartHour,
      calendarEndHour,
      calendarHours,
      streakProtection,
    }),
    [
      colorMode,
      accentColor,
      appFont,
      backgroundPattern,
      cornerRadiusLevel,
      cardStyle,
      showDescriptions,
      statsCardStyles,
      statsCardWidth,
      statsCardCorners,
      headerCollapse,
      navBarStyle,
      navBarCurve,
      navBarCorners,
      firstDayOfWeek,
      calendarStartHour,
      calendarEndHour,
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

  const openFont = useCallback(() => {
    router.push('/settings/font');
    buzz();
  }, [router, buzz]);

  const openCalendarHours = useCallback(() => {
    router.push('/settings/calendar-hours');
    buzz();
  }, [router, buzz]);

  const openStatsCard = useCallback(() => {
    router.push('/settings/stats-card');
    buzz();
  }, [router, buzz]);

  const openSheet = useCallback(
    (sheet: Exclude<PreferenceSheetType, null>) => {
      buzz();
      setActiveSheet(sheet);
    },
    [buzz]
  );

  const closeSheet = useCallback(() => {
    setActiveSheet(null);
  }, []);

  const toggleShowDescriptions = useCallback(
    (val: boolean) => {
      buzz();
      useSettingsStore.getState().updateSetting('showDescriptions', val);
    },
    [buzz]
  );

  const toggleStreakProtection = useCallback(
    (val: boolean) => {
      buzz();
      useSettingsStore.getState().updateSetting('streakProtection', val);
    },
    [buzz]
  );

  const selectCardStyle = useCallback(
    (val: HomeCardStyle) => {
      buzz();
      useSettingsStore.getState().updateSetting('cardStyle', val);
    },
    [buzz]
  );

  const selectHeaderCollapse = useCallback(
    (val: HeaderCollapseMode) => {
      buzz();
      useSettingsStore.getState().updateSetting('headerCollapse', val);
    },
    [buzz]
  );

  const selectNavBarStyle = useCallback(
    (val: NavBarStyle) => {
      buzz();
      useSettingsStore.getState().updateSetting('navBarStyle', val);
    },
    [buzz]
  );

  const selectNavBarCurve = useCallback(
    (val: NavBarCurve) => {
      buzz();
      useSettingsStore.getState().updateSetting('navBarCurve', val);
    },
    [buzz]
  );

  const selectNavBarCorners = useCallback(
    (val: NavBarCorners) => {
      buzz();
      useSettingsStore.getState().updateSetting('navBarCorners', val);
    },
    [buzz]
  );

  const selectFirstDay = useCallback(
    (val: FirstDayOfWeek) => {
      buzz();
      useSettingsStore.getState().updateSetting('firstDayOfWeek', val);
    },
    [buzz]
  );

  const selectAppFont = useCallback(
    (val: AppFontId) => {
      buzz();
      useSettingsStore.getState().updateSetting('appFont', val);
    },
    [buzz]
  );

  const updateCalendarHoursRange = useCallback(
    (startHour: number, endHour: number) => {
      buzz();
      const formatted = formatCalendarHoursRange(startHour, endHour);
      useSettingsStore.getState().updateSettingsMany({
        calendarStartHour: startHour,
        calendarEndHour: endHour,
        calendarHours: formatted,
      });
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

  const fontSummary = useMemo(
    () => FONT_FAMILIES[appFont]?.label ?? 'Plus Jakarta Sans',
    [appFont]
  );

  const cardStyleLabel = useMemo(
    () => CARD_STYLE_PRESETS.find((p) => p.id === cardStyle)?.title ?? 'Classic',
    [cardStyle]
  );

  const navBarStyleLabel = useMemo(
    () => NAV_BAR_STYLE_OPTIONS.find((o) => o.id === navBarStyle)?.title ?? 'Flat',
    [navBarStyle]
  );

  const navBarCornersLabel = useMemo(
    () => NAV_BAR_CORNERS_OPTIONS.find((o) => o.id === navBarCorners)?.title ?? 'Rounded',
    [navBarCorners]
  );

  const statsCardSummary = useMemo(() => {
    const firstStyleTitle =
      STATS_CARD_STYLES.find((s) => s.id === statsCardStyles[0])?.title ?? 'Dots';
    const styleTxt =
      statsCardStyles.length > 1
        ? `${firstStyleTitle} +${statsCardStyles.length - 1}`
        : firstStyleTitle;
    const widthTxt =
      STATS_CARD_WIDTH_OPTIONS.find((w) => w.id === statsCardWidth)?.title ?? 'Full width';
    const cornerTxt =
      STATS_CARD_CORNERS_OPTIONS.find((c) => c.id === statsCardCorners)?.title.toLowerCase() ??
      'wrapped';
    return `${styleTxt} · ${widthTxt}, ${cornerTxt}`;
  }, [statsCardStyles, statsCardWidth, statsCardCorners]);

  return {
    state,
    activeSheet,
    colorsSummary,
    styleSummary,
    fontSummary,
    cardStyleLabel,
    headerCollapseLabel: cap(headerCollapse),
    navBarStyleLabel,
    navBarCurveLabel: cap(navBarCurve),
    navBarCornersLabel,
    firstDayLabel: cap(firstDayOfWeek),
    statsCardSummary,
    openColors,
    openStyle,
    openFont,
    openCalendarHours,
    openStatsCard,
    openSheet,
    closeSheet,
    toggleShowDescriptions,
    toggleStreakProtection,
    selectCardStyle,
    selectHeaderCollapse,
    selectNavBarStyle,
    selectNavBarCurve,
    selectNavBarCorners,
    selectFirstDay,
    updateCalendarHoursRange,
    selectColorMode,
    selectAccentColor,
    selectBackgroundPattern,
    selectCornerRadiusLevel,
    selectAppFont,
  };
}
