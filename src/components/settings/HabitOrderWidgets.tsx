import React, { useCallback, useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from '../common/ThemedText';
import Animated, {
  SharedValue,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { usePanGesture, GestureDetector } from 'react-native-gesture-handler';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';
import { HabitWithStatus } from '../../types/habit';
import { BeautifulHabitIcon } from '../home/BeautifulHabitIcon';
import { CardPatternBackdrop } from '../home/CardPatternBackdrop';

const ITEM_GAP = 14;
const ESTIMATED_ROW_HEIGHT = 122;

const DOTS_6_PATH =
  'M4.5,4a1.4,1.4 0 1,0 2.8,0a1.4,1.4 0 1,0 -2.8,0 ' +
  'M10.7,4a1.4,1.4 0 1,0 2.8,0a1.4,1.4 0 1,0 -2.8,0 ' +
  'M4.5,10a1.4,1.4 0 1,0 2.8,0a1.4,1.4 0 1,0 -2.8,0 ' +
  'M10.7,10a1.4,1.4 0 1,0 2.8,0a1.4,1.4 0 1,0 -2.8,0 ' +
  'M4.5,16a1.4,1.4 0 1,0 2.8,0a1.4,1.4 0 1,0 -2.8,0 ' +
  'M10.7,16a1.4,1.4 0 1,0 2.8,0a1.4,1.4 0 1,0 -2.8,0';

function getTopForSlot(targetSlot: number, slots: number[], heights: number[]): number {
  'worklet';
  let y = 0;
  for (let s = 0; s < targetSlot; s++) {
    for (let k = 0; k < slots.length; k++) {
      if (slots[k] === s) {
        y += (heights[k] || ESTIMATED_ROW_HEIGHT) + ITEM_GAP;
        break;
      }
    }
  }
  return y;
}

function findItemAtSlot(targetSlot: number, slots: number[]): number {
  'worklet';
  for (let k = 0; k < slots.length; k++) {
    if (slots[k] === targetSlot) return k;
  }
  return -1;
}

interface DraggableOrderCardProps {
  habit: HabitWithStatus;
  index: number;
  count: number;
  slotsSv: SharedValue<number[]>;
  heightsSv: SharedValue<number[]>;
  activeItemSv: SharedValue<number>;
  dragTopSv: SharedValue<number>;
  dragStartTopSv: SharedValue<number>;
  onMeasureHeight: (idx: number, height: number) => void;
  onPickupHaptic: () => void;
  onSwapHaptic: () => void;
  onCommitOrder: (slotOfIndex: number[]) => void;
}

const DraggableOrderCard: React.FC<DraggableOrderCardProps> = React.memo(({
  habit,
  index,
  count,
  slotsSv,
  heightsSv,
  activeItemSv,
  dragTopSv,
  dragStartTopSv,
  onMeasureHeight,
  onPickupHaptic,
  onSwapHaptic,
  onCommitOrder,
}) => {
  const pct = habit.isCompleted
    ? 100
    : Math.round((habit.currentValue / Math.max(habit.targetCount, 1)) * 100);
  const streakText = habit.currentStreak > 0 ? `${habit.currentStreak}d streak` : 'No streaks';
  const freqText =
    habit.frequencyType === 'every_day'
      ? 'Everyday'
      : habit.frequencyType === 'weekdays'
        ? 'Weekdays'
        : habit.frequencyType === 'weekends'
          ? 'Weekends'
          : 'Custom';

  const buildPanConfig = useCallback(
    (activateAfterMs: number) => ({
      ...(activateAfterMs > 0
        ? { activateAfterLongPress: activateAfterMs }
        : { minDistance: 2 }),
      onActivate: () => {
        'worklet';
        activeItemSv.value = index;
        const startTop = getTopForSlot(slotsSv.value[index], slotsSv.value, heightsSv.value);
        dragStartTopSv.value = startTop;
        dragTopSv.value = startTop;
        scheduleOnRN(onPickupHaptic);
      },
      onUpdate: (e: { translationY: number }) => {
        'worklet';
        if (activeItemSv.value !== index) return;
        const nextTop = dragStartTopSv.value + e.translationY;
        dragTopSv.value = nextTop;

        const myH = heightsSv.value[index] || ESTIMATED_ROW_HEIGHT;
        const centerY = nextTop + myH * 0.5;
        const slots = slotsSv.value;
        const curSlot = slots[index];

        if (curSlot > 0) {
          const prevIdx = findItemAtSlot(curSlot - 1, slots);
          if (prevIdx !== -1) {
            const prevTop = getTopForSlot(curSlot - 1, slots, heightsSv.value);
            const prevMid = prevTop + (heightsSv.value[prevIdx] || ESTIMATED_ROW_HEIGHT) * 0.55;
            if (centerY < prevMid) {
              const nextSlots = [...slots];
              nextSlots[index] = curSlot - 1;
              nextSlots[prevIdx] = curSlot;
              slotsSv.value = nextSlots;
              scheduleOnRN(onSwapHaptic);
              return;
            }
          }
        }

        if (curSlot < count - 1) {
          const nextIdx = findItemAtSlot(curSlot + 1, slots);
          if (nextIdx !== -1) {
            const nextItemTop = getTopForSlot(curSlot + 1, slots, heightsSv.value);
            const nextMid = nextItemTop + (heightsSv.value[nextIdx] || ESTIMATED_ROW_HEIGHT) * 0.45;
            if (centerY > nextMid) {
              const nextSlots = [...slots];
              nextSlots[index] = curSlot + 1;
              nextSlots[nextIdx] = curSlot;
              slotsSv.value = nextSlots;
              scheduleOnRN(onSwapHaptic);
            }
          }
        }
      },
      onFinalize: () => {
        'worklet';
        if (activeItemSv.value !== index) return;
        const finalSlots = [...slotsSv.value];
        activeItemSv.value = -1;
        scheduleOnRN(onCommitOrder, finalSlots);
      },
    }),
    [
      index,
      count,
      activeItemSv,
      slotsSv,
      heightsSv,
      dragStartTopSv,
      dragTopSv,
      onPickupHaptic,
      onSwapHaptic,
      onCommitOrder,
    ]
  );

  const handleConfig = useMemo(() => buildPanConfig(0), [buildPanConfig]);
  const cardConfig = useMemo(() => buildPanConfig(110), [buildPanConfig]);

  // Grabbing the 6-dot handle activates immediately; card body lifts after fast 110ms hold
  const handleGesture = usePanGesture(handleConfig);
  const cardGesture = usePanGesture(cardConfig);

  const cardAnimStyle = useAnimatedStyle(() => {
    const isDragging = activeItemSv.value === index;
    const targetTop = getTopForSlot(slotsSv.value[index], slotsSv.value, heightsSv.value);
    const y = isDragging
      ? dragTopSv.value
      : withSpring(targetTop, { damping: 24, stiffness: 360, mass: 0.72 });

    return {
      zIndex: isDragging ? 999 : 1,
      transform: [
        { translateY: y },
        {
          scale: withSpring(isDragging ? 1.028 : 1, {
            damping: 22,
            stiffness: 340,
            mass: 0.65,
          }),
        },
      ],
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: isDragging ? 10 : 2 },
      shadowOpacity: withTiming(isDragging ? 0.2 : 0.035, { duration: 120 }),
      shadowRadius: isDragging ? 16 : 8,
      elevation: withTiming(isDragging ? 14 : 1.5, { duration: 110 }),
    };
  });

  return (
    <Animated.View
      style={[styles.cardWrapper, cardAnimStyle]}
      onLayout={(e) => onMeasureHeight(index, e.nativeEvent.layout.height)}
    >
      <View style={styles.cardSurface}>
        <CardPatternBackdrop />

        <View style={styles.topRow}>
          <GestureDetector gesture={cardGesture}>
            <View style={styles.bodyTouchZone}>
              <BeautifulHabitIcon icon={habit.icon} title={habit.title} size={46} filled />
              <View style={styles.infoCol}>
                <Text style={styles.title} numberOfLines={1}>
                  {habit.title}
                </Text>
                <View style={styles.metaWrapRow}>
                  <View style={styles.metaChip}>
                    <Ionicons name="flash-outline" size={13} color="#64748B" />
                    <Text style={styles.metaText}>{streakText}</Text>
                  </View>
                  <View style={styles.metaChip}>
                    <Ionicons name="disc-outline" size={13} color="#64748B" />
                    <Text style={styles.metaText}>{pct}%</Text>
                  </View>
                  <View style={styles.metaChip}>
                    <Ionicons name="repeat-outline" size={13} color="#64748B" />
                    <Text style={styles.metaText}>{freqText}</Text>
                  </View>
                </View>
              </View>
            </View>
          </GestureDetector>

          <GestureDetector gesture={handleGesture}>
            <View style={styles.handleHitZone}>
              <Svg width={18} height={20} viewBox="0 0 18 20">
                <Path d={DOTS_6_PATH} fill="#475569" />
              </Svg>
            </View>
          </GestureDetector>
        </View>

        {Boolean(habit.description) && (
          <Text style={styles.descText}>{habit.description}</Text>
        )}
      </View>
    </Animated.View>
  );
});

interface HabitOrderDraggableListProps {
  habits: HabitWithStatus[];
  onPickupHaptic: () => void;
  onSwapHaptic: () => void;
  onCommitOrder: (slotOfIndex: number[]) => void;
}

/**
 * High-Performance UI-Thread Reorderable Habit Stack
 * Drives drag translation, elevated drop shadow, and slot swapping purely on UI thread.
 */
export const HabitOrderDraggableList: React.FC<HabitOrderDraggableListProps> = React.memo(({
  habits,
  onPickupHaptic,
  onSwapHaptic,
  onCommitOrder,
}) => {
  const slotsSv = useSharedValue<number[]>(habits.map((_, i) => i));
  const heightsSv = useSharedValue<number[]>(habits.map(() => ESTIMATED_ROW_HEIGHT));
  const activeItemSv = useSharedValue(-1);
  const dragTopSv = useSharedValue(0);
  const dragStartTopSv = useSharedValue(0);
  const totalHeightSv = useSharedValue(habits.length * (ESTIMATED_ROW_HEIGHT + ITEM_GAP));

  const onMeasureHeight = useCallback(
    (idx: number, height: number) => {
      const next = [...heightsSv.value];
      if (Math.abs((next[idx] ?? 0) - height) < 1) return;
      next[idx] = height;
      heightsSv.value = next;
      let sum = 0;
      for (let i = 0; i < next.length; i++) {
        sum += (next[i] || ESTIMATED_ROW_HEIGHT) + ITEM_GAP;
      }
      totalHeightSv.value = sum;
    },
    [heightsSv, totalHeightSv]
  );

  const containerAnimStyle = useAnimatedStyle(() => ({
    height: Math.max(200, totalHeightSv.value),
  }));

  if (habits.length === 0) {
    return (
      <View style={styles.emptyBox}>
        <Text style={styles.emptyText}>No active habits to reorder yet.</Text>
      </View>
    );
  }

  return (
    <Animated.View style={[styles.listContainer, containerAnimStyle]}>
      {habits.map((habit, idx) => (
        <DraggableOrderCard
          key={habit.id}
          habit={habit}
          index={idx}
          count={habits.length}
          slotsSv={slotsSv}
          heightsSv={heightsSv}
          activeItemSv={activeItemSv}
          dragTopSv={dragTopSv}
          dragStartTopSv={dragStartTopSv}
          onMeasureHeight={onMeasureHeight}
          onPickupHaptic={onPickupHaptic}
          onSwapHaptic={onSwapHaptic}
          onCommitOrder={onCommitOrder}
        />
      ))}
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  listContainer: {
    marginHorizontal: 16,
    marginTop: 16,
    position: 'relative',
  },
  cardWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
  },
  cardSurface: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#ECEFF6',
    borderBottomWidth: 2,
    borderBottomColor: '#E3E8F5',
    padding: 15,
    overflow: 'hidden',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bodyTouchZone: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoCol: {
    flex: 1,
    marginLeft: 13,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    letterSpacing: -0.2,
  },
  metaWrapRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 10,
    marginTop: 4,
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#64748B',
  },
  handleHitZone: {
    width: 38,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: -6,
  },
  descText: {
    fontSize: 13.5,
    color: '#475569',
    lineHeight: 19.5,
    marginTop: 12,
  },
  emptyBox: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14.5,
    color: '#64748B',
  },
});
