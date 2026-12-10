import React from 'react';
import { View, StyleSheet, ScrollView, Pressable } from 'react-native';
import { Text } from '../../components/common/ThemedText';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SettingsHeader } from '../../components/settings/SettingsHeader';
import {
  HabitCheckInPeriodCard,
  RemindersActionSheets,
  RemindersGeneralCard,
  RemindersSocialCard,
} from '../../components/settings/RemindersWidgets';
import { useRemindersScreen } from '../../features/settings/hooks/useRemindersScreen';

/**
 * Declarative Reminders & Notifications View Shell (< 150 lines)
 * Matches Reference Screenshots: General, Habit Reminders (2x2 period chips), Social & Community.
 */
export default function RemindersScreen() {
  const insets = useSafeAreaInsets();
  const {
    state,
    habits,
    activeSheet,
    openSheet,
    closeSheet,
    setBoolSetting,
    selectCheckInPeriod,
    selectSound,
    selectPeriodTime,
  } = useRemindersScreen();

  const paused = !state.allowNotifications;

  return (
    <View style={styles.container}>
      <SettingsHeader title="Reminders & Notifications" />
      <ScrollView
        contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 20) + 28 }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionTitle}>General</Text>
        <RemindersGeneralCard
          accentColor={state.accentColor}
          allowNotifications={state.allowNotifications}
          defaultSound={state.defaultNotificationSound}
          onToggleAllow={(v) => setBoolSetting('allowNotifications', v)}
          onPressSound={() => openSheet('sound')}
          onPressTimes={() => openSheet('defaultTimes')}
        />

        <View style={styles.rowHeader}>
          <Text style={styles.sectionTitleNoPad}>Habit Reminders</Text>
          <Pressable
            onPress={() => openSheet('allHabitReminders')}
            style={({ pressed }) => [styles.seeAllBtn, pressed && { opacity: 0.65 }]}
          >
            <Text style={styles.seeAllTxt}>See all</Text>
            <Ionicons name="chevron-forward" size={14} color="#64748B" />
          </Pressable>
        </View>

        <HabitCheckInPeriodCard
          accentColor={state.accentColor}
          dailyCheckInEnabled={state.dailyCheckInEnabled}
          selectedPeriod={state.dailyCheckInPeriod}
          milestoneReachedEnabled={state.milestoneReachedEnabled}
          dimmed={paused}
          onToggleDaily={(v) => setBoolSetting('dailyCheckInEnabled', v)}
          onSelectPeriod={selectCheckInPeriod}
          onToggleMilestone={(v) => setBoolSetting('milestoneReachedEnabled', v)}
        />

        <Text style={styles.sectionTitle}>Social & Community</Text>
        <RemindersSocialCard
          accentColor={state.accentColor}
          friendlyActivity={state.friendlyActivityEnabled}
          commentsReactions={state.commentsReactionsEnabled}
          challengesBadges={state.challengesBadgesEnabled}
          dimmed={paused}
          onToggleFriendly={(v) => setBoolSetting('friendlyActivityEnabled', v)}
          onToggleComments={(v) => setBoolSetting('commentsReactionsEnabled', v)}
          onToggleChallenges={(v) => setBoolSetting('challengesBadgesEnabled', v)}
        />
      </ScrollView>

      <RemindersActionSheets
        activeSheet={activeSheet}
        accentColor={state.accentColor}
        selectedSound={state.defaultNotificationSound}
        morningTime={state.morningNotificationTime}
        afternoonTime={state.afternoonNotificationTime}
        eveningTime={state.eveningNotificationTime}
        habits={habits}
        onSelectSound={selectSound}
        onSelectPeriodTime={selectPeriodTime}
        onClose={closeSheet}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F7FB' },
  sectionTitle: { fontSize: 15.5, fontWeight: '600', color: '#0F172A', marginHorizontal: 18, marginTop: 20, marginBottom: 10 },
  sectionTitleNoPad: { fontSize: 15.5, fontWeight: '600', color: '#0F172A' },
  rowHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginHorizontal: 18, marginTop: 20, marginBottom: 10 },
  seeAllBtn: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  seeAllTxt: { fontSize: 13.5, color: '#64748B', fontWeight: '500' },
});
