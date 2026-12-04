import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SettingsHeader } from '../../components/settings/SettingsHeader';
import { CalendarHoursCard } from '../../components/settings/CalendarHoursCard';
import { usePreferencesScreen } from '../../features/settings/hooks/usePreferencesScreen';

/**
 * Declarative Calendar Hours View Shell (< 150 lines)
 * Matches Reference Screenshot: Sunrise/Sunset daylight curve & dual-thumb hour range slider.
 */
export default function CalendarHoursScreen() {
  const insets = useSafeAreaInsets();
  const { state, updateCalendarHoursRange } = usePreferencesScreen();

  return (
    <View style={styles.container}>
      <SettingsHeader title="Calendar hours" />
      <ScrollView
        contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 20) + 20 }}
        showsVerticalScrollIndicator={false}
      >
        <CalendarHoursCard
          startHour={state.calendarStartHour}
          endHour={state.calendarEndHour}
          accentColor={state.accentColor}
          onChangeRange={updateCalendarHoursRange}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F7FB' },
});
