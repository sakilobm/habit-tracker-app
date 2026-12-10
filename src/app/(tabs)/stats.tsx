import React, { useMemo, useState, useCallback } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useProgressStats } from '../../features/stats/hooks/useProgressStats';
import { useHabitStore } from '../../features/habits/stores/habitStore';
import { ProgressHeader } from '../../components/stats/ProgressHeader';
import {
  ProgressCardRenderer,
  ProgressCardRenderContext,
} from '../../components/stats/ProgressCardRenderer';
import {
  StatsCustomizeButton,
  StatsCustomizeEditStack,
  StatsEditBanner,
} from '../../components/stats/StatsCustomizeEditStack';
import { HabitActionSheet } from '../../components/home/HabitActionSheet';

/**
 * Declarative Progress / Stats View Shell (< 150 lines)
 * Renders memoized analytics cards in custom user order and an in-place
 * wobbling drag-and-drop Edit Mode backed by `useProgressStats`.
 */
export default function StatsScreen() {
  const insets = useSafeAreaInsets();
  const [isDraggingCard, setIsDraggingCard] = useState(false);

  const {
    period,
    analytics,
    selectedBarKey,
    selectedCalendarDate,
    habitsSortAsc,
    visibleCards,
    orderedPeriodCardIds,
    isCustomizeOpen,
    setIsCustomizeOpen,
    isCompletionInfoOpen,
    handleSelectPeriod,
    handleStepPeriod,
    handleSelectBar,
    handleSelectCalendarDay,
    handleToggleHabitsSort,
    handleToggleCompletionInfo,
    handleToggleCard,
    handleReorderCards,
    handlePressHabit,
    handlePressHighlight,
  } = useProgressStats();

  const { activeHabitForSheet, closeHabitSheet } = useHabitStore();

  const cardCtx = useMemo<ProgressCardRenderContext>(
    () => ({
      period, analytics, selectedBarKey, selectedCalendarDate, habitsSortAsc, isCompletionInfoOpen,
      onSelectBar: handleSelectBar, onSelectCalendarDay: handleSelectCalendarDay,
      onToggleHabitsSort: handleToggleHabitsSort, onToggleCompletionInfo: handleToggleCompletionInfo,
      onPressHabit: handlePressHabit, onPressHighlight: handlePressHighlight,
    }),
    [
      period, analytics, selectedBarKey, selectedCalendarDate, habitsSortAsc, isCompletionInfoOpen,
      handleSelectBar, handleSelectCalendarDay, handleToggleHabitsSort, handleToggleCompletionInfo,
      handlePressHabit, handlePressHighlight,
    ]
  );

  const enabledCount = useMemo(
    () => orderedPeriodCardIds.filter((id) => visibleCards[id]).length,
    [orderedPeriodCardIds, visibleCards]
  );

  const handleEnterCustomize = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsCustomizeOpen(true);
  }, [setIsCustomizeOpen]);

  const handleExitCustomize = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsDraggingCard(false);
    setIsCustomizeOpen(false);
  }, [setIsCustomizeOpen]);

  return (
    <View style={styles.container}>
      <ProgressHeader
        period={period} periodLabel={analytics.periodLabel} canGoNext={analytics.canGoNext}
        onSelectPeriod={handleSelectPeriod} onStepPeriod={handleStepPeriod}
      />

      {isCustomizeOpen && (
        <StatsEditBanner
          period={period} enabledCount={enabledCount}
          totalCount={orderedPeriodCardIds.length} onDone={handleExitCustomize}
        />
      )}

      <ScrollView
        scrollEnabled={!isDraggingCard}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max(insets.bottom, 16) + 76 }]}
        showsVerticalScrollIndicator={false}
      >
        {isCustomizeOpen ? (
          <StatsCustomizeEditStack
            orderedCardIds={orderedPeriodCardIds} visibleCards={visibleCards} ctx={cardCtx}
            onToggleCard={handleToggleCard} onReorderCards={handleReorderCards}
            onDragActiveChange={setIsDraggingCard}
          />
        ) : (
          <>
            {orderedPeriodCardIds.map((cardId) =>
              visibleCards[cardId] ? <ProgressCardRenderer key={cardId} cardId={cardId} ctx={cardCtx} /> : null
            )}
            <StatsCustomizeButton onPress={handleEnterCustomize} />
          </>
        )}
      </ScrollView>

      <HabitActionSheet
        habit={activeHabitForSheet} visible={Boolean(activeHabitForSheet)}
        onClose={closeHabitSheet} onNavigateToStats={closeHabitSheet}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F7FB' },
  scrollContent: { padding: 16 },
});
