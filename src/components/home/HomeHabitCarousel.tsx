import React from 'react';
import { StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';
import { HabitLayoutMode, HabitWithStatus } from '../../types/habit';
import { HabitHeatmapData } from '../../features/habits/hooks/useHomeHabits';
import { RoutinrHabitCard } from './RoutinrHabitCard';
import { HabitCardDual } from './HabitCardDual';
import { HabitCardGrid } from './HabitCardGrid';

interface HomeHabitCarouselProps {
  habits: HabitWithStatus[];
  layoutMode: HabitLayoutMode;
  heatmapByHabit: Record<string, HabitHeatmapData>;
  viewportAnimStyle: any;
  panel0Style: any;
  panel1Style: any;
  panel2Style: any;
  onPanelLayout: (idx: 0 | 1 | 2, height: number) => void;
  onPressHabit: (habit: HabitWithStatus) => void;
  onToggleHabit: (habitId: string) => void;
}

/**
 * Pre-Mounted 3-Panel UI-Thread Habit Carousel
 * Keeps List, Dual Calendar, and 15-Week Heatmap panels mounted in GPU memory
 * so filter taps glide smoothly at 120 FPS with zero unmount/remount lag.
 */
export const HomeHabitCarousel: React.FC<HomeHabitCarouselProps> = React.memo(({
  habits,
  layoutMode,
  heatmapByHabit,
  viewportAnimStyle,
  panel0Style,
  panel1Style,
  panel2Style,
  onPanelLayout,
  onPressHabit,
  onToggleHabit,
}) => {
  return (
    <Animated.View style={[styles.cardsViewport, viewportAnimStyle]}>
      {/* Panel 0: Compact List */}
      <Animated.View
        style={[styles.carouselPanel, panel0Style]}
        pointerEvents={layoutMode === 'list' ? 'auto' : 'none'}
        onLayout={(e) => onPanelLayout(0, e.nativeEvent.layout.height)}
      >
        {habits.map((h) => (
          <RoutinrHabitCard key={h.id} habit={h} onPress={onPressHabit} onToggle={onToggleHabit} />
        ))}
      </Animated.View>

      {/* Panel 1: Weekly Dual Card */}
      <Animated.View
        style={[styles.carouselPanel, panel1Style]}
        pointerEvents={layoutMode === 'dual' ? 'auto' : 'none'}
        onLayout={(e) => onPanelLayout(1, e.nativeEvent.layout.height)}
      >
        {habits.map((h) => (
          <HabitCardDual key={h.id} habit={h} onPress={onPressHabit} onToggle={onToggleHabit} />
        ))}
      </Animated.View>

      {/* Panel 2: 15-Week Habit Heatmap */}
      <Animated.View
        style={[styles.carouselPanel, panel2Style]}
        pointerEvents={layoutMode === 'grid' ? 'auto' : 'none'}
        onLayout={(e) => onPanelLayout(2, e.nativeEvent.layout.height)}
      >
        {habits.map((h) => (
          <HabitCardGrid
            key={h.id}
            habit={h}
            heatmap={heatmapByHabit[h.id]}
            onPress={onPressHabit}
            onToggle={onToggleHabit}
          />
        ))}
      </Animated.View>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  cardsViewport: {
    marginHorizontal: 16,
    marginTop: 14,
    overflow: 'hidden',
    position: 'relative',
  },
  carouselPanel: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
});
