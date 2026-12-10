import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text } from '../../components/common/ThemedText';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SettingsHeader } from '../../components/settings/SettingsHeader';
import {
  ChallengeCard,
  ChallengesActionSheets,
  ChallengesEmptyState,
  ChallengesTopActionsBar,
} from '../../components/settings/ChallengesWidgets';
import { useChallengesScreen } from '../../features/settings/hooks/useChallengesScreen';

/**
 * Declarative My Challenges View Shell (< 150 lines)
 * Matches Reference Screenshots: Empty state, Join/New top bar, Active/Ended lists & Start/Length/Habits sheets.
 */
export default function ChallengesScreen() {
  const insets = useSafeAreaInsets();
  const {
    habits,
    accentColor,
    challenges,
    activeChallenges,
    endedChallenges,
    activeSheet,
    draftTitle,
    setDraftTitle,
    draftReason,
    setDraftReason,
    draftWho,
    draftHabitIds,
    draftLengthDays,
    joinCodeInput,
    setJoinCodeInput,
    joinError,
    openCreateSheet,
    openJoinSheet,
    openHabitSelector,
    openLengthSelector,
    selectLength,
    returnToCreate,
    closeSheet,
    cycleAudience,
    toggleDraftHabit,
    createChallenge,
    joinChallengeByCode,
    openChallengeDetail,
  } = useChallengesScreen();

  return (
    <View style={styles.container}>
      <SettingsHeader title="My Challenges" />

      {challenges.length === 0 ? (
        <ChallengesEmptyState
          accentColor={accentColor}
          onNewChallenge={openCreateSheet}
          onJoinWithCode={openJoinSheet}
        />
      ) : (
        <ScrollView
          contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 20) + 28 }}
          showsVerticalScrollIndicator={false}
        >
          <ChallengesTopActionsBar
            accentColor={accentColor}
            onJoin={openJoinSheet}
            onCreate={openCreateSheet}
          />

          {activeChallenges.length > 0 && (
            <>
              <Text style={styles.sectionHeading}>Active</Text>
              {activeChallenges.map((chal) => (
                <ChallengeCard
                  key={chal.id}
                  challenge={chal}
                  habits={habits}
                  onPress={openChallengeDetail}
                />
              ))}
            </>
          )}

          {endedChallenges.length > 0 && (
            <>
              <Text style={styles.sectionHeading}>Ended</Text>
              {endedChallenges.map((chal) => (
                <ChallengeCard
                  key={chal.id}
                  challenge={chal}
                  habits={habits}
                  onPress={openChallengeDetail}
                />
              ))}
            </>
          )}
        </ScrollView>
      )}

      <ChallengesActionSheets
        activeSheet={activeSheet}
        accentColor={accentColor}
        habits={habits}
        draftTitle={draftTitle}
        draftReason={draftReason}
        draftWho={draftWho}
        draftHabitIds={draftHabitIds}
        draftLengthDays={draftLengthDays}
        joinCodeInput={joinCodeInput}
        joinError={joinError}
        onChangeTitle={setDraftTitle}
        onChangeReason={setDraftReason}
        onCycleAudience={cycleAudience}
        onOpenHabitSelector={openHabitSelector}
        onOpenLengthSelector={openLengthSelector}
        onSelectLength={selectLength}
        onToggleHabit={toggleDraftHabit}
        onReturnToCreate={returnToCreate}
        onCreateChallenge={createChallenge}
        onChangeJoinCode={setJoinCodeInput}
        onJoinChallenge={joinChallengeByCode}
        onClose={closeSheet}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F7FB' },
  sectionHeading: {
    fontSize: 15.5,
    fontWeight: '700',
    color: '#0F172A',
    marginHorizontal: 18,
    marginTop: 14,
    marginBottom: 10,
  },
});
