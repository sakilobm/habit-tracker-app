import React from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';
import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ACCENT_PALETTES, useSettingsStore } from '../../features/settings/stores/settingsStore';
import { useHabitDetail } from '../../features/habits/hooks/useHabitDetail';
import { useProgressiveMount } from '../../hooks/useProgressiveMount';
import { HabitDetailHeroSection, HabitDetailStickyHeader } from '../../components/habits/detail/HabitDetailHeaderAndHero';
import { HabitDetailCalendarCard } from '../../components/habits/detail/HabitDetailCalendarCard';
import { HabitDetailChallengeCard } from '../../components/habits/detail/HabitDetailChallengeCard';
import { HabitDetailInsightsCard } from '../../components/habits/detail/HabitDetailInsightsCard';
import {
  AddHabitNoteModal, HabitActivityModal, HabitDetailAboutCard,
  HabitDetailNotesCard, HabitDetailStatisticsCard, HabitOptionsModal,
} from '../../components/habits/detail/HabitDetailStatsNotesAbout';
import { Text } from '../../components/common/ThemedText';

/**
 * Declarative Habit Detail & Insights View Shell (< 130 lines)
 * Uses UI-thread sticky scroll title reveal and staged below-the-fold mounting for instant 60/120 FPS entry.
 */
export default function HabitDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const insets = useSafeAreaInsets();
  const accent = ACCENT_PALETTES[useSettingsStore((s) => s.accentColor)];
  const d = useHabitDetail(String(id || ''));
  const mountLimit = useProgressiveMount(5, { initial: 2, batchSize: 3 });

  const scrollY = useSharedValue(0);
  const handleScroll = useAnimatedScrollHandler({
    onScroll: (e) => {
      scrollY.value = e.contentOffset.y;
    },
  });

  if (!d.habit) {
    return (
      <View style={styles.root}>
        <HabitDetailStickyHeader
          title="Habit" scrollY={scrollY} topInset={insets.top} accentTint={accent.tint}
          onBack={d.handleBack} onEdit={() => {}} onOpenOptions={() => {}}
        />
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyTxt}>Habit not found.</Text>
        </View>
      </View>
    );
  }

  const a = d.analytics;
  return (
    <View style={styles.root}>
      <HabitDetailStickyHeader
        title={d.habit.title} scrollY={scrollY} topInset={insets.top} accentTint={accent.tint}
        onBack={d.handleBack} onEdit={d.handleEditHabit} onOpenOptions={() => d.setOptionsVisible(true)}
      />

      <Animated.ScrollView
        onScroll={handleScroll}
        scrollEventThrottle={16}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max(insets.bottom, 20) + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        <HabitDetailHeroSection
          habit={d.habit} currentStreak={a.currentStreak} daysDone={a.daysDone}
          bestStreak={a.bestStreak} accentPrimary={accent.primary}
        />

        <HabitDetailCalendarCard
          calPeriod={d.calPeriod} calOffset={d.calOffset} calTitle={a.calTitle}
          weekCells={a.weekCells} monthCells={a.monthCells}
          yearWeeks={a.yearWeeks} yearMonthMarkers={a.yearMonthMarkers}
          accentPrimary={accent.primary} accentTint={accent.tint}
          onSelectPeriod={d.handleSelectCalPeriod} onStepPeriod={d.handleStepCal}
          onResetToday={d.handleResetCalToday} onToggleDate={d.handleToggleDate}
        />

        {mountLimit >= 3 && a.challengeCard && (
          <HabitDetailChallengeCard
            habitIcon={d.habit.icon} challengeCard={a.challengeCard}
            accentPrimary={accent.primary} accentDeep={accent.deep} accentTint={accent.tint}
            onOpenChallenge={d.handleOpenChallenge}
          />
        )}

        {mountLimit >= 4 && (
          <HabitDetailInsightsCard
            consistencyPct={a.consistencyPct} consistencyTier={a.consistencyTier}
            momentumPoints={a.momentumPoints} goalAveragePct={a.goalAveragePct}
            goalAverageValLabel={a.goalAverageValLabel} goalTargetLabel={a.goalTargetLabel}
            weekdayPattern={a.weekdayPattern} mostActiveWeekday={a.mostActiveWeekday}
            accentPrimary={accent.primary}
          />
        )}

        {mountLimit >= 5 && (
          <>
            <HabitDetailStatisticsCard
              statRangeLabel={a.statRangeLabel} statBars={a.statBars}
              statAvgLineRatio={a.statAvgLineRatio} dailyAvgLabel={a.dailyAvgLabel}
              avgDeltaPct={a.avgDeltaPct} bestDayValueLabel={a.bestDayValueLabel}
              bestDayDateLabel={a.bestDayDateLabel} totalValueLabel={a.totalValueLabel}
              daysOnGoal={a.daysOnGoal} statRangeDays={a.statRangeDays}
              daysOnGoalPct={a.daysOnGoalPct} accentPrimary={accent.primary}
              onCycleRange={d.handleCycleStatRange}
            />
            <HabitDetailNotesCard
              notes={a.notesList} accentTint={accent.tint}
              onAddNotePress={() => d.setNoteModalVisible(true)}
            />
            <HabitDetailAboutCard
              startedLabel={a.startedLabel} remindersLabel="Off"
              onEditSchedule={d.handleEditHabit}
              onOpenActivity={() => d.setActivityModalVisible(true)}
            />
          </>
        )}
      </Animated.ScrollView>

      <HabitOptionsModal
        visible={d.optionsVisible} onClose={() => d.setOptionsVisible(false)}
        onShare={d.handleShareHabit} onOpenChallenge={() => d.handleOpenChallenge(a.challengeCard?.challenge.id)}
        onAutomate={() => { d.setOptionsVisible(false); d.handleEditHabit(); }}
        onArchive={d.handleArchiveHabit} onDelete={d.handleDeleteHabit}
      />
      <AddHabitNoteModal
        visible={d.noteModalVisible} accentPrimary={accent.primary}
        onSave={d.handleSaveNote} onClose={() => d.setNoteModalVisible(false)}
      />
      <HabitActivityModal
        visible={d.activityModalVisible} logs={d.rawLogs}
        onClose={() => d.setActivityModalVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F3F4F8' },
  scrollContent: { paddingHorizontal: 16 },
  emptyWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyTxt: { fontSize: 15, color: '#64748B' },
});
