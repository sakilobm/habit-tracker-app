import React, { useMemo } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SettingsHeader } from '../../components/settings/SettingsHeader';
import { SettingsControlCard, PreferenceRowItem } from '../../components/settings/SettingsControlCard';
import { PreferencesPickers } from '../../components/settings/PreferencesPickers';
import { usePreferencesScreen } from '../../features/settings/hooks/usePreferencesScreen';

/**
 * Declarative Preferences View Shell (< 150 lines)
 * Matches Reference Screenshots: Appearance · Home screen · Nav bar · Days & streaks + live bottom sheets.
 */
export default function PreferencesScreen() {
  const insets = useSafeAreaInsets();
  const {
    state,
    activeSheet,
    colorsSummary,
    styleSummary,
    fontSummary,
    cardStyleLabel,
    headerCollapseLabel,
    navBarStyleLabel,
    navBarCurveLabel,
    navBarCornersLabel,
    firstDayLabel,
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
  } = usePreferencesScreen();

  const appearanceRows = useMemo<PreferenceRowItem[]>(
    () => [
      { id: 'colors', icon: 'color-palette-outline', title: 'Colors', subtitle: colorsSummary, onPress: openColors },
      { id: 'style', icon: 'scan-outline', title: 'Style', subtitle: styleSummary, onPress: openStyle },
      { id: 'font', icon: 'text-outline', title: 'Font', subtitle: fontSummary, rightAccessory: 'pill', pillText: fontSummary, onPress: openFont },
    ],
    [colorsSummary, styleSummary, fontSummary, openColors, openStyle, openFont]
  );

  const homeRows = useMemo<PreferenceRowItem[]>(
    () => [
      { id: 'cardStyle', icon: 'grid-outline', title: 'Card style', subtitle: 'Look of each habit card', rightAccessory: 'pill', pillText: cardStyleLabel, onPress: () => openSheet('cardStyle') },
      { id: 'showDesc', icon: 'text-outline', title: 'Show descriptions', subtitle: 'Line under each habit name', rightAccessory: 'toggle', toggleValue: state.showDescriptions, onToggle: toggleShowDescriptions },
      { id: 'statsCard', icon: 'disc-outline', title: 'Stats card', subtitle: statsCardSummary, onPress: openStatsCard },
      { id: 'collapse', icon: 'browsers-outline', title: 'Header collapse', subtitle: 'Top bar as you scroll', rightAccessory: 'pill', pillText: headerCollapseLabel, onPress: () => openSheet('headerCollapse') },
    ],
    [cardStyleLabel, state.showDescriptions, statsCardSummary, headerCollapseLabel, openSheet, toggleShowDescriptions, openStatsCard]
  );

  const navRows = useMemo<PreferenceRowItem[]>(
    () => [
      { id: 'barStyle', icon: 'tablet-landscape-outline', title: 'Bar style', subtitle: 'Look of the bottom bar', rightAccessory: 'pill', pillText: navBarStyleLabel, onPress: () => openSheet('navBarStyle') },
      { id: 'curve', icon: 'pulse-outline', title: 'Curve', subtitle: 'Shape around the + button', rightAccessory: 'pill', pillText: navBarCurveLabel, onPress: () => openSheet('navBarCurve') },
      { id: 'corners', icon: 'crop-outline', title: 'Corners', subtitle: 'Top corners of the flat bar', rightAccessory: 'pill', pillText: navBarCornersLabel, onPress: () => openSheet('navBarCorners') },
    ],
    [navBarStyleLabel, navBarCurveLabel, navBarCornersLabel, openSheet]
  );

  const daysRows = useMemo<PreferenceRowItem[]>(
    () => [
      { id: 'firstDay', icon: 'calendar-outline', title: 'First day of week', subtitle: 'Start of your calendar week', rightAccessory: 'pill', pillText: firstDayLabel, onPress: () => openSheet('firstDayOfWeek') },
      { id: 'hours', icon: 'time-outline', title: 'Calendar hours', subtitle: state.calendarHours, onPress: openCalendarHours },
      { id: 'streak', icon: 'snow-outline', title: 'Streak protection', subtitle: 'Save a streak from a missed day', rightAccessory: 'toggle', toggleValue: state.streakProtection, onToggle: toggleStreakProtection },
    ],
    [firstDayLabel, state.calendarHours, state.streakProtection, openSheet, openCalendarHours, toggleStreakProtection]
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

      <PreferencesPickers
        activeSheet={activeSheet}
        accentColor={state.accentColor}
        cardStyle={state.cardStyle}
        headerCollapse={state.headerCollapse}
        navBarStyle={state.navBarStyle}
        navBarCurve={state.navBarCurve}
        navBarCorners={state.navBarCorners}
        firstDayOfWeek={state.firstDayOfWeek}
        onSelectCardStyle={selectCardStyle}
        onSelectHeaderCollapse={selectHeaderCollapse}
        onSelectNavBarStyle={selectNavBarStyle}
        onSelectNavBarCurve={selectNavBarCurve}
        onSelectNavBarCorners={selectNavBarCorners}
        onSelectFirstDay={selectFirstDay}
        onClose={closeSheet}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F7FB' },
});
