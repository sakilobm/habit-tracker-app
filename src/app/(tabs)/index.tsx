import React, { useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HomeHeaderWithCalendar } from '../../components/home/HomeHeaderWithCalendar';
import { DottedFanArc } from '../../components/home/DottedFanArc';
import { WeekAndStreakCards } from '../../components/home/WeekAndStreakCards';
import { HomeHabitCarousel } from '../../components/home/HomeHabitCarousel';
import { HabitActionSheet } from '../../components/home/HabitActionSheet';
import { useHomeHabits } from '../../features/habits/hooks/useHomeHabits';

/**
 * Declarative Home View Shell (< 150 lines)
 * Hosts morphing lavender header, unified analytics sheet, and pre-mounted
 * 3-panel UI-thread habit carousel (List · Dual Calendar · 15-Week Heatmap).
 */
export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    habits,
    layoutMode,
    selectedDate,
    activeHabitForSheet,
    scrollY,
    viewportAnimStyle,
    panel0Style,
    panel1Style,
    panel2Style,
    completionPercentage,
    streakDays,
    streakTarget,
    streakPercentage,
    weekAverage,
    heatmapByHabit,
    onPanelLayout,
    handleScroll,
    handleToggleHabit,
    handleSelectLayout,
    handleOpenSheet,
    handleCloseSheet,
    setSelectedDate,
  } = useHomeHabits();

  const handlePressProfile = useCallback(() => router.push('/profile'), [router]);
  const handleNavigateStats = useCallback(() => router.push('/stats'), [router]);
  const handleOpenCalendar = useCallback(() => {}, []);

  const topSpacerHeight = Math.max(insets.top, 24) + 188;
  // Clear CustomTabBar (68 + insets.bottom) plus raised + hexagon (24) cleanly
  const bottomPadding = Math.max(insets.bottom, 16) + 112;

  return (
    <View style={styles.container}>
      <Animated.ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPadding }]}
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        alwaysBounceVertical
        bounces
      >
        <View style={styles.analyticsSheet}>
          <View style={[styles.topSpacer, { height: topSpacerHeight }]} />
          <DottedFanArc
            percentage={completionPercentage}
            weekPercentage={weekAverage}
            streakPercentage={streakPercentage}
          />
          <WeekAndStreakCards weekAverage={weekAverage} streakDays={streakDays} streakTarget={streakTarget} />
        </View>

        <HomeHabitCarousel
          habits={habits}
          layoutMode={layoutMode}
          heatmapByHabit={heatmapByHabit}
          viewportAnimStyle={viewportAnimStyle}
          panel0Style={panel0Style}
          panel1Style={panel1Style}
          panel2Style={panel2Style}
          onPanelLayout={onPanelLayout}
          onPressHabit={handleOpenSheet}
          onToggleHabit={handleToggleHabit}
        />
      </Animated.ScrollView>

      <HomeHeaderWithCalendar
        currentLayout={layoutMode}
        onSelectLayout={handleSelectLayout}
        selectedDate={selectedDate}
        onSelectDate={setSelectedDate}
        scrollY={scrollY}
        onPressProfile={handlePressProfile}
        onOpenCalendar={handleOpenCalendar}
      />

      <HabitActionSheet
        habit={activeHabitForSheet}
        visible={Boolean(activeHabitForSheet)}
        onClose={handleCloseSheet}
        onNavigateToStats={handleNavigateStats}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F7FB' },
  scrollView: { flex: 1 },
  scrollContent: { backgroundColor: '#F6F7FB' },
  analyticsSheet: {
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderColor: '#ECEFF6',
    shadowColor: '#1E293B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 1,
  },
  topSpacer: { width: '100%' },
});
