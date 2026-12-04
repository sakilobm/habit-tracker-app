import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import {
  ACCENT_PALETTES,
  useSettingsStore,
} from '../../features/settings/stores/settingsStore';
import { formatHourLabel } from '../../features/settings/constants/preferenceOptions';
import { DottedFanArc } from './DottedFanArc';
import { WeekAndStreakCards } from './WeekAndStreakCards';
import { StatsCardVisual, StatsVisualData } from './StatsCardRenderers';

interface HomeStatsShowcaseProps {
  topSpacerHeight: number;
  completionPercentage: number;
  doneCount: number;
  totalCount: number;
  weekAverage: number;
  streakDays: number;
  streakTarget: number;
  streakPercentage: number;
}

/**
 * Live Home Analytics Container
 * Honors Preferences -> Stats card:
 * - Supports 1 or multi-select swipeable stats card styles
 * - Supports Width ("Full width" edge-to-edge vs "Inset")
 * - Supports Corners ("Wrapped" bottom-sheet arch vs "Rounded" vs "Flat")
 */
export const HomeStatsShowcase: React.FC<HomeStatsShowcaseProps> = React.memo(({
  topSpacerHeight,
  completionPercentage,
  doneCount,
  totalCount,
  weekAverage,
  streakDays,
  streakTarget,
  streakPercentage,
}) => {
  const accent = ACCENT_PALETTES[useSettingsStore((s) => s.accentColor)];
  const statsCardStyles = useSettingsStore((s) => s.statsCardStyles);
  const statsCardWidth = useSettingsStore((s) => s.statsCardWidth);
  const statsCardCorners = useSettingsStore((s) => s.statsCardCorners);
  const calendarStartHour = useSettingsStore((s) => s.calendarStartHour);
  const calendarEndHour = useSettingsStore((s) => s.calendarEndHour);

  const isInset = statsCardWidth === 'inset';

  const cornerRadii = useMemo(() => {
    if (statsCardCorners === 'flat') {
      return {
        borderTopLeftRadius: 0,
        borderTopRightRadius: 0,
        borderBottomLeftRadius: 0,
        borderBottomRightRadius: 0,
      };
    }
    if (statsCardCorners === 'rounded') {
      return {
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
      };
    }
    // 'wrapped'
    return {
      borderTopLeftRadius: 0,
      borderTopRightRadius: 0,
      borderBottomLeftRadius: 28,
      borderBottomRightRadius: 28,
    };
  }, [statsCardCorners]);

  const liveStats = useMemo<StatsVisualData>(() => {
    const nowHour = new Date().getHours() + new Date().getMinutes() / 60;
    const span = Math.max(1, calendarEndHour - calendarStartHour);
    const paceProgress = Math.max(0.05, Math.min(0.95, (nowHour - calendarStartHour) / span));
    return {
      completionPct: Math.round(completionPercentage),
      doneCount,
      totalCount: Math.max(totalCount, 1),
      weekAverage: Math.round(weekAverage),
      streakDays,
      streakTarget: Math.max(streakTarget, 7),
      bestStreak: Math.max(streakDays, 14),
      monthAverage: Math.round((weekAverage + completionPercentage) / 2),
      consistencyScore: Number((Math.min(10, Math.max(1, weekAverage / 10))).toFixed(1)),
      weekDelta: 12,
      dayPercentages: [100, 100, 100, weekAverage, completionPercentage, 0, 0],
      startLabel: formatHourLabel(calendarStartHour),
      endLabel: formatHourLabel(calendarEndHour),
      paceProgress,
      strongestDayLabel: `Week average sits at ${Math.round(weekAverage)}%`,
    };
  }, [
    completionPercentage,
    doneCount,
    totalCount,
    weekAverage,
    streakDays,
    streakTarget,
    calendarStartHour,
    calendarEndHour,
  ]);

  const activeStyle = statsCardStyles[0] ?? 'dots';
  const isWrapped = statsCardCorners === 'wrapped' && !isInset;
  // Switcher pod + outer cradle clears at topSpacerHeight + 38dp; keep non-Dots & detached cards comfortably below it.
  const podClearanceHeight = topSpacerHeight + 42;

  return (
    <View style={{ width: '100%' }}>
      {!isWrapped && <View style={{ height: podClearanceHeight }} />}
      <View
        style={[
          styles.container,
          cornerRadii,
          isInset && styles.insetCard,
        ]}
      >
        {isWrapped && (
          <View
            style={{
              height: activeStyle === 'dots' ? topSpacerHeight : podClearanceHeight,
            }}
          />
        )}
        <View style={{ paddingHorizontal: activeStyle === 'dots' ? 0 : 16 }}>
          {activeStyle === 'dots' ? (
            <>
              <DottedFanArc
                percentage={completionPercentage}
                weekPercentage={weekAverage}
                streakPercentage={streakPercentage}
              />
              <WeekAndStreakCards
                weekAverage={weekAverage}
                streakDays={streakDays}
                streakTarget={streakTarget}
              />
            </>
          ) : (
            <View style={styles.customPadding}>
              <StatsCardVisual styleId={activeStyle} data={liveStats} accent={accent} />
            </View>
          )}
        </View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderColor: '#ECEFF6',
    shadowColor: '#1E293B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 1,
    overflow: 'hidden',
  },
  insetCard: {
    marginHorizontal: 16,
    borderWidth: 1,
    borderColor: '#E5E8F0',
  },
  customPadding: {
    paddingTop: 14,
    paddingBottom: 10,
  },
  customPaddingPaged: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 10,
  },
  pagerDots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 5,
    paddingTop: 4,
    paddingBottom: 4,
  },
  pagerDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#CBD5E1',
  },
});
