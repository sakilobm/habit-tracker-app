import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text } from '../../components/common/ThemedText';
import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ChallengeAddHabitSheet,
  ChallengeDaysCalendarCard,
  ChallengeDetailHeader,
  ChallengeHeroBlock,
  ChallengeLinkedHabitsSection,
  ChallengeOverflowMenu,
  ChallengeProgressCard,
} from '../../components/settings/ChallengeDetailWidgets';
import { useChallengeDetail } from '../../features/settings/hooks/useChallengeDetail';

/**
 * Declarative Challenge Detail View Shell (< 150 lines)
 * Matches Reference Screenshots: Day counter, calendar grid, linked habits & overflow menu.
 */
export default function ChallengeDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const insets = useSafeAreaInsets();
  const {
    challenge,
    habits,
    linkedHabits,
    accentColor,
    analytics,
    menuOpen,
    setMenuOpen,
    addHabitModalOpen,
    setAddHabitModalOpen,
    handleToggleHabit,
    handleAddHabitIds,
    handleOpenHabitDetail,
    handleInvitePeople,
    handleEndChallenge,
    handleDeleteChallenge,
  } = useChallengeDetail(String(id || ''));

  if (!challenge) {
    return (
      <View style={styles.container}>
        <ChallengeDetailHeader onPressMenu={() => {}} />
        <View style={styles.emptyCenter}>
          <Text style={styles.emptyTxt}>Challenge not found.</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ChallengeDetailHeader onPressMenu={() => setMenuOpen(true)} />

      <ScrollView
        contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 20) + 28 }}
        showsVerticalScrollIndicator={false}
      >
        <ChallengeHeroBlock
          challenge={challenge}
          linkedHabits={linkedHabits}
          accentColor={accentColor}
          dateRangeLabel={analytics.dateRangeLabel}
        />

        <ChallengeProgressCard
          currentDay={analytics.currentDay}
          totalDays={analytics.totalDays}
          isOngoing={analytics.isOngoing}
          progressRatio={analytics.progressRatio}
          endDateLabel={analytics.endDateLabel}
          streakCount={analytics.streakCount}
          doneDaysCount={analytics.doneDaysCount}
          elapsedDaysCount={analytics.elapsedDaysCount}
          onTrackLabel={analytics.onTrackLabel}
          accentColor={accentColor}
        />

        <ChallengeDaysCalendarCard
          titleLabel={analytics.isOngoing ? 'Your progress' : `Your ${analytics.totalDays} days`}
          doneCount={analytics.doneDaysCount}
          elapsedCount={analytics.elapsedDaysCount}
          cells={analytics.cells}
          accentColor={accentColor}
        />

        <ChallengeLinkedHabitsSection
          linkedHabits={linkedHabits}
          accentColor={accentColor}
          onToggleHabit={handleToggleHabit}
          onOpenHabit={handleOpenHabitDetail}
          onAddHabitPress={() => setAddHabitModalOpen(true)}
          onShareInvite={handleInvitePeople}
        />
      </ScrollView>

      <ChallengeOverflowMenu
        visible={menuOpen}
        onClose={() => setMenuOpen(false)}
        onInvite={handleInvitePeople}
        onEnd={handleEndChallenge}
        onDelete={handleDeleteChallenge}
      />

      <ChallengeAddHabitSheet
        visible={addHabitModalOpen}
        allHabits={habits}
        selectedIds={challenge.habitIds}
        accentColor={accentColor}
        onAddSelected={handleAddHabitIds}
        onClose={() => setAddHabitModalOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F7FB' },
  emptyCenter: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyTxt: { fontSize: 15, color: '#64748B' },
});
