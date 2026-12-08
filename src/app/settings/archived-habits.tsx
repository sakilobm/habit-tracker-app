import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SettingsHeader } from '../../components/settings/SettingsHeader';
import {
  ArchivedHabitsEmptyState,
  ArchivedHabitCard,
} from '../../components/settings/ArchivedHabitsWidgets';
import { useArchivedHabitsScreen } from '../../features/settings/hooks/useArchivedHabitsScreen';

/**
 * Declarative Archived Habits View Shell (< 150 lines)
 * Displays either the centered empty state or a scrollable list of archived habits.
 */
export default function ArchivedHabitsScreen() {
  const insets = useSafeAreaInsets();
  const {
    archivedHabits,
    accentColor,
    handleRestore,
    handleDelete,
  } = useArchivedHabitsScreen();

  return (
    <View style={styles.container}>
      <SettingsHeader title="Archived Habits" />

      {archivedHabits.length === 0 ? (
        <ArchivedHabitsEmptyState />
      ) : (
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom, 20) + 28 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {archivedHabits.map((habit) => (
            <ArchivedHabitCard
              key={habit.id}
              habit={habit}
              accentColor={accentColor}
              onRestore={handleRestore}
              onDelete={handleDelete}
            />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F7FB',
  },
  scrollContent: {
    paddingTop: 14,
    paddingHorizontal: 16,
    gap: 12,
  },
});
