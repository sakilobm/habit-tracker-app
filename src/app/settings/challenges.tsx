import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SettingsHeader } from '../../components/settings/SettingsHeader';
import {
  ChallengeCard,
  ChallengesActionSheets,
  ChallengesEmptyState,
} from '../../components/settings/ChallengesWidgets';
import { useChallengesScreen } from '../../features/settings/hooks/useChallengesScreen';
import { ACCENT_PALETTES } from '../../features/settings/stores/settingsStore';

/**
 * Declarative My Challenges View Shell (< 150 lines)
 * Matches Reference Screenshots: Empty state, Start Challenge + Select Habits, Join Code & Active cards.
 */
export default function ChallengesScreen() {
  const insets = useSafeAreaInsets();
  const {
    habits,
    accentColor,
    challenges,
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
    returnToCreate,
    closeSheet,
    cycleAudience,
    cycleLength,
    toggleDraftHabit,
    createChallenge,
    joinChallengeByCode,
    logChallengeDay,
    deleteChallenge,
  } = useChallengesScreen();

  const accent = ACCENT_PALETTES[accentColor];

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
          {challenges.map((chal) => (
            <ChallengeCard
              key={chal.id}
              challenge={chal}
              accentColor={accentColor}
              onLogDay={logChallengeDay}
              onDelete={deleteChallenge}
            />
          ))}

          <View style={styles.actionsWrap}>
            <Pressable
              onPress={openCreateSheet}
              style={({ pressed }) => [
                styles.primaryBtn,
                { backgroundColor: accent.primary },
                pressed && { opacity: 0.9 },
              ]}
            >
              <Text style={styles.primaryTxt}>New challenge</Text>
            </Pressable>

            <Pressable
              onPress={openJoinSheet}
              style={({ pressed }) => [styles.secondaryBtn, pressed && { opacity: 0.8 }]}
            >
              <Text style={styles.secondaryTxt}>Join with code</Text>
            </Pressable>
          </View>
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
        onCycleLength={cycleLength}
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
  actionsWrap: { paddingHorizontal: 16, marginTop: 18, gap: 10 },
  primaryBtn: {
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryTxt: { fontSize: 15.5, fontWeight: '600', color: '#FFFFFF' },
  secondaryBtn: {
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E8F0',
  },
  secondaryTxt: { fontSize: 15.5, fontWeight: '600', color: '#0F172A' },
});
