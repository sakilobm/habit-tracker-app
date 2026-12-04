import React, { useMemo } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SettingsHeader } from '../../components/settings/SettingsHeader';
import { SettingsControlCard, PreferenceRowItem } from '../../components/settings/SettingsControlCard';
import { usePreferencesScreen } from '../../features/settings/hooks/usePreferencesScreen';

/**
 * Declarative Preferences View Shell (< 150 lines)
 * Matches Reference Screenshots 2 & 3: Appearance · Home screen · Nav bar · Days & streaks.
 */
export default function PreferencesScreen() {
  const insets = useSafeAreaInsets();
  const {
    state,
    colorsSummary,
    styleSummary,
    cardStyleLabel,
    headerCollapseLabel,
    navBarStyleLabel,
    navBarCurveLabel,
    navBarCornersLabel,
    firstDayLabel,
    statsCardSummary,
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
  } = usePreferencesScreen();

  const appearanceRows = useMemo<PreferenceRowItem[]>(
    () => [
      { id: 'colors', icon: 'color-palette-outline', title: 'Colors', subtitle: colorsSummary, onPress: openColors },
      { id: 'style', icon: 'scan-outline', title: 'Style', subtitle: styleSummary, onPress: openStyle },
    ],
    [colorsSummary, styleSummary, openColors, openStyle]
  );

  const homeRows = useMemo<PreferenceRowItem[]>(
    () => [
      { id: 'cardStyle', icon: 'grid-outline', title: 'Card style', subtitle: 'Look of each habit card', rightAccessory: 'pill', pillText: cardStyleLabel, onPress: cycleCardStyle },
      { id: 'showDesc', icon: 'text-outline', title: 'Show descriptions', subtitle: 'Line under each habit name', rightAccessory: 'toggle', toggleValue: state.showDescriptions, onToggle: toggleShowDescriptions },
      { id: 'statsCard', icon: 'disc-outline', title: 'Stats card', subtitle: statsCardSummary, onPress: cycleStatsCardMode },
      { id: 'collapse', icon: 'browsers-outline', title: 'Header collapse', subtitle: 'Top bar as you scroll', rightAccessory: 'pill', pillText: headerCollapseLabel, onPress: toggleHeaderCollapse },
    ],
    [cardStyleLabel, state.showDescriptions, statsCardSummary, headerCollapseLabel, cycleCardStyle, toggleShowDescriptions, cycleStatsCardMode, toggleHeaderCollapse]
  );

  const navRows = useMemo<PreferenceRowItem[]>(
    () => [
      { id: 'barStyle', icon: 'tablet-landscape-outline', title: 'Bar style', subtitle: 'Look of the bottom bar', rightAccessory: 'pill', pillText: navBarStyleLabel, onPress: toggleNavBarStyle },
      { id: 'curve', icon: 'pulse-outline', title: 'Curve', subtitle: 'Shape around the + button', rightAccessory: 'pill', pillText: navBarCurveLabel, onPress: toggleNavBarCurve },
      { id: 'corners', icon: 'crop-outline', title: 'Corners', subtitle: 'Top corners of the flat bar', rightAccessory: 'pill', pillText: navBarCornersLabel, onPress: toggleNavBarCorners },
    ],
    [navBarStyleLabel, navBarCurveLabel, navBarCornersLabel, toggleNavBarStyle, toggleNavBarCurve, toggleNavBarCorners]
  );

  const daysRows = useMemo<PreferenceRowItem[]>(
    () => [
      { id: 'firstDay', icon: 'calendar-outline', title: 'First day of week', subtitle: 'Start of your calendar week', rightAccessory: 'pill', pillText: firstDayLabel, onPress: toggleFirstDay },
      { id: 'hours', icon: 'time-outline', title: 'Calendar hours', subtitle: state.calendarHours, onPress: cycleCalendarHours },
      { id: 'streak', icon: 'snow-outline', title: 'Streak protection', subtitle: 'Save a streak from a missed day', rightAccessory: 'toggle', toggleValue: state.streakProtection, onToggle: toggleStreakProtection },
    ],
    [firstDayLabel, state.calendarHours, state.streakProtection, toggleFirstDay, cycleCalendarHours, toggleStreakProtection]
  );

  return (
    <View style={styles.container}>
      <SettingsHeader title="Preferences" />
      <ScrollView
        contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 20) + 20 }}
        showsVerticalScrollIndicator={false}
      >
        <SettingsControlCard sectionTitle="Appearance" items={appearanceRows} />
        <SettingsControlCard sectionTitle="Home screen" items={homeRows} />
        <SettingsControlCard sectionTitle="Nav bar" items={navRows} />
        <SettingsControlCard sectionTitle="Days & streaks" items={daysRows} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F7FB' },
});
