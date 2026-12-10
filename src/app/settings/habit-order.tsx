import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { Text } from '../../components/common/ThemedText';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SettingsHeader } from '../../components/settings/SettingsHeader';
import { HabitOrderDraggableList } from '../../components/settings/HabitOrderWidgets';
import { useHabitOrderScreen } from '../../features/settings/hooks/useHabitOrderScreen';

/**
 * Declarative Habit Order View Shell (< 150 lines)
 * Displays a smooth, UI-thread draggable list of active habits to customize home order.
 */
export default function HabitOrderScreen() {
  const insets = useSafeAreaInsets();
  const {
    orderedHabits,
    triggerPickupHaptic,
    triggerSwapHaptic,
    commitSlotOrder,
  } = useHabitOrderScreen();

  return (
    <View style={styles.container}>
      <SettingsHeader title="Habit Order" />

      {orderedHabits.length === 0 ? (
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyTitle}>No active habits</Text>
          <Text style={styles.emptySubtitle}>
            Create a habit first to customize the order it appears on Home.
          </Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom, 20) + 28 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <HabitOrderDraggableList
            habits={orderedHabits}
            onPickupHaptic={triggerPickupHaptic}
            onSwapHaptic={triggerSwapHaptic}
            onCommitOrder={commitSlotOrder}
          />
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
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 36,
    paddingBottom: 60,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: '#64748B',
    textAlign: 'center',
  },
});
