import React, { useMemo, useState, useCallback, useRef, useEffect, startTransition } from 'react';
import { View, StyleSheet, ScrollView, NativeSyntheticEvent, NativeScrollEvent } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useProgressStats } from '../../features/stats/hooks/useProgressStats';
import { useHabitStore } from '../../features/habits/stores/habitStore';
import { ProgressHeader } from '../../components/stats/ProgressHeader';
import { ProgressCardRenderContext } from '../../components/stats/ProgressCardRenderer';
import {
  StatsCustomizeButton,
  StatsCustomizeEditStack,
  StatsEditBanner,
} from '../../components/stats/StatsCustomizeEditStack';
import { HabitActionSheet } from '../../components/home/HabitActionSheet';

/**
 * Declarative Progress / Stats View Shell (< 150 lines)
 * Coordinates zero-unmount customization, smooth scroll-to-top transition, and analytics cards.
 */
export default function StatsScreen() {
  const insets = useSafeAreaInsets();
  const scrollViewRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const scrollYRef = useRef(0);
  const enterTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const contentOpacitySv = useSharedValue(1);
  const [isDraggingCard, setIsDraggingCard] = useState(false);

  const {
    period, analytics, selectedBarKey, selectedCalendarDate, habitsSortAsc, visibleCards,
    orderedPeriodCardIds, isCustomizeOpen, setIsCustomizeOpen, isCompletionInfoOpen,
    handleSelectPeriod, handleStepPeriod, handleSelectBar, handleSelectCalendarDay,
    handleToggleHabitsSort, handleToggleCompletionInfo, handleToggleCard, handleReorderCards,
    handlePressHabit, handlePressHighlight,
  } = useProgressStats();

  const activeHabitForSheet = useHabitStore((s) => s.activeHabitForSheet);
  const closeHabitSheet = useHabitStore((s) => s.closeHabitSheet);

  useEffect(() => () => {
    if (enterTimerRef.current) clearTimeout(enterTimerRef.current);
  }, []);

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

  const fadeStyle = useAnimatedStyle(() => ({ opacity: contentOpacitySv.value }));

  const handleScroll = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
    scrollYRef.current = e.nativeEvent.contentOffset.y;
  }, []);

  const handleEnterCustomize = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (enterTimerRef.current) clearTimeout(enterTimerRef.current);
    const needsScroll = scrollYRef.current > 24;
    if (needsScroll) {
      scrollViewRef.current?.scrollTo({ y: 0, animated: true });
    }
    contentOpacitySv.value = 0.72;
    enterTimerRef.current = setTimeout(() => {
      startTransition(() => setIsCustomizeOpen(true));
      contentOpacitySv.value = withTiming(1, { duration: 240, easing: Easing.out(Easing.cubic) });
    }, needsScroll ? 180 : 0);
  }, [contentOpacitySv, setIsCustomizeOpen]);

  const handleExitCustomize = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (enterTimerRef.current) clearTimeout(enterTimerRef.current);
    setIsDraggingCard(false);
    contentOpacitySv.value = 0.78;
    startTransition(() => setIsCustomizeOpen(false));
    scrollViewRef.current?.scrollTo({ y: 0, animated: true });
    contentOpacitySv.value = withTiming(1, { duration: 220, easing: Easing.out(Easing.cubic) });
  }, [contentOpacitySv, setIsCustomizeOpen]);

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
        ref={scrollViewRef}
        scrollEnabled={!isDraggingCard}
        onScroll={handleScroll}
        scrollEventThrottle={64}
        contentContainerStyle={[
          styles.scrollContent,
          isCustomizeOpen && styles.scrollContentEdit,
          { paddingBottom: Math.max(insets.bottom, 16) + 76 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={fadeStyle}>
          <StatsCustomizeEditStack
            isEditMode={isCustomizeOpen} orderedCardIds={orderedPeriodCardIds} visibleCards={visibleCards}
            ctx={cardCtx} onToggleCard={handleToggleCard} onReorderCards={handleReorderCards}
            onDragActiveChange={setIsDraggingCard}
          />
          {!isCustomizeOpen && <StatsCustomizeButton onPress={handleEnterCustomize} />}
        </Animated.View>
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
  scrollContentEdit: { paddingTop: 2 },
});
