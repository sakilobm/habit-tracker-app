import { useCallback, useMemo, useState } from 'react';
import { LayoutAnimation, Platform, UIManager } from 'react-native';
import * as Haptics from 'expo-haptics';
import {
  useSettingsStore,
  StatsCardStyleId,
  StatsCardWidth,
  StatsCardCorners,
} from '../stores/settingsStore';
import {
  STATS_CARD_STYLES,
  STATS_CARD_WIDTH_OPTIONS,
  STATS_CARD_CORNERS_OPTIONS,
} from '../constants/preferenceOptions';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const SMOOTH_COLLAPSE = {
  duration: 210,
  create: { type: LayoutAnimation.Types.easeInEaseOut, property: LayoutAnimation.Properties.opacity },
  update: { type: LayoutAnimation.Types.easeInEaseOut },
  delete: { type: LayoutAnimation.Types.easeInEaseOut, property: LayoutAnimation.Properties.opacity },
};

/**
 * Headless Hook: Stats Card Configuration Screen
 * Handles multi-style selection (1+ swipeable styles), Width, Corners, and smooth collapsible sections.
 */
export function useStatsCardSettings() {
  const accentColor = useSettingsStore((s) => s.accentColor);
  const statsCardStyles = useSettingsStore((s) => s.statsCardStyles);
  const statsCardWidth = useSettingsStore((s) => s.statsCardWidth);
  const statsCardCorners = useSettingsStore((s) => s.statsCardCorners);
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);

  const [styleExpanded, setStyleExpanded] = useState(true);
  const [widthExpanded, setWidthExpanded] = useState(true);
  const [cornersExpanded, setCornersExpanded] = useState(true);

  const buzz = useCallback(() => {
    if (hapticsEnabled) void Haptics.selectionAsync();
  }, [hapticsEnabled]);

  const toggleStyleExpanded = useCallback(() => {
    buzz();
    LayoutAnimation.configureNext(SMOOTH_COLLAPSE);
    setStyleExpanded((prev) => !prev);
  }, [buzz]);

  const toggleWidthExpanded = useCallback(() => {
    buzz();
    LayoutAnimation.configureNext(SMOOTH_COLLAPSE);
    setWidthExpanded((prev) => !prev);
  }, [buzz]);

  const toggleCornersExpanded = useCallback(() => {
    buzz();
    LayoutAnimation.configureNext(SMOOTH_COLLAPSE);
    setCornersExpanded((prev) => !prev);
  }, [buzz]);

  const selectStyle = useCallback(
    (styleId: StatsCardStyleId) => {
      const { statsCardStyles: current, updateSetting } = useSettingsStore.getState();
      if (current.length === 1 && current[0] === styleId) return;
      updateSetting('statsCardStyles', [styleId]);
      buzz();
    },
    [buzz]
  );

  const selectWidth = useCallback(
    (width: StatsCardWidth) => {
      if (width !== statsCardWidth) {
        buzz();
        useSettingsStore.getState().updateSetting('statsCardWidth', width);
      }
    },
    [buzz, statsCardWidth]
  );

  const selectCorners = useCallback(
    (corners: StatsCardCorners) => {
      if (corners !== statsCardCorners) {
        buzz();
        useSettingsStore.getState().updateSetting('statsCardCorners', corners);
      }
    },
    [buzz, statsCardCorners]
  );

  const stylePillLabel = useMemo(() => {
    const activeId = statsCardStyles[0] ?? 'dots';
    return STATS_CARD_STYLES.find((s) => s.id === activeId)?.title ?? 'Dots';
  }, [statsCardStyles]);

  const widthPillLabel = useMemo(
    () => STATS_CARD_WIDTH_OPTIONS.find((w) => w.id === statsCardWidth)?.title ?? 'Full width',
    [statsCardWidth]
  );

  const cornersPillLabel = useMemo(
    () => STATS_CARD_CORNERS_OPTIONS.find((c) => c.id === statsCardCorners)?.title ?? 'Wrapped',
    [statsCardCorners]
  );

  return {
    accentColor,
    selectedStyle: statsCardStyles[0] ?? 'dots',
    statsCardWidth,
    statsCardCorners,
    styleExpanded,
    widthExpanded,
    cornersExpanded,
    stylePillLabel,
    widthPillLabel,
    cornersPillLabel,
    toggleStyleExpanded,
    toggleWidthExpanded,
    toggleCornersExpanded,
    selectStyle,
    selectWidth,
    selectCorners,
  };
}
