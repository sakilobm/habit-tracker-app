import React, { useCallback, useEffect } from 'react';
import { View, StyleSheet, Switch, TouchableOpacity, LayoutChangeEvent } from 'react-native';
import Animated, {
  Easing,
  SharedValue,
  cancelAnimation,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '../common/ThemedText';
import { ACCENT_PALETTES, useSettingsStore } from '../../features/settings/stores/settingsStore';
import {
  PROGRESS_CARD_LABELS,
  ProgressCardId,
  ProgressPeriod,
} from '../../features/stats/hooks/useProgressStats';
import { ProgressCardRenderContext, ProgressCardRenderer } from './ProgressCardRenderer';

const ITEM_GAP = 14;
const SPRING_CONFIG = { damping: 24, stiffness: 320, mass: 0.55 };

interface BannerProps {
  period: ProgressPeriod;
  enabledCount: number;
  totalCount: number;
  onDone: () => void;
}

/**
 * Sticky accent edit-mode banner shown beneath the Progress header when customizing cards.
 */
export const StatsEditBanner: React.FC<BannerProps> = React.memo(
  ({ period, enabledCount, totalCount, onDone }) => {
    const accentColor = useSettingsStore((s) => s.accentColor);
    const accent = ACCENT_PALETTES[accentColor];

    return (
      <View style={[styles.banner, { backgroundColor: accent.primary }]}>
        <View style={styles.bannerLeft}>
          <Ionicons name="grid-outline" size={16} color="#FFFFFF" />
          <Text style={styles.bannerText}>
            Edit {period} cards · {enabledCount} of {totalCount} on
          </Text>
        </View>
        <TouchableOpacity
          style={styles.doneBtn}
          onPress={onDone}
          activeOpacity={0.85}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={[styles.doneBtnText, { color: accent.primary }]}>Done</Text>
        </TouchableOpacity>
      </View>
    );
  }
);

/**
 * 6-dot tactile drag grip matching the mobile OS edit-mode handle.
 */
const SixDotGrip: React.FC = React.memo(() => (
  <View style={styles.gripGrid} accessibilityLabel="Drag to reorder">
    {[0, 1, 2].map((row) => (
      <View key={row} style={styles.gripRow}>
        <View style={styles.gripDot} />
        <View style={styles.gripDot} />
      </View>
    ))}
  </View>
));

interface CardRowProps {
  cardId: ProgressCardId;
  index: number;
  enabled: boolean;
  accentPrimary: string;
  ctx: ProgressCardRenderContext;
  wobbleSv: SharedValue<number>;
  naturalOrderSv: SharedValue<ProgressCardId[]>;
  slotsSv: SharedValue<ProgressCardId[]>;
  heightsSv: SharedValue<Record<string, number>>;
  activeIdSv: SharedValue<ProgressCardId | null>;
  dragTranslationYSv: SharedValue<number>;
  onToggleCard: (id: ProgressCardId) => void;
  onMeasureHeight: (id: ProgressCardId, height: number) => void;
  onDragStart: () => void;
  onDragSwapHaptic: () => void;
  onDragEndCommit: (nextOrder: ProgressCardId[]) => void;
}

const EditableStatsCardRow: React.FC<CardRowProps> = React.memo(
  ({
    cardId,
    index,
    enabled,
    accentPrimary,
    ctx,
    wobbleSv,
    naturalOrderSv,
    slotsSv,
    heightsSv,
    activeIdSv,
    dragTranslationYSv,
    onToggleCard,
    onMeasureHeight,
    onDragStart,
    onDragSwapHaptic,
    onDragEndCommit,
  }) => {
    const handleLayout = useCallback(
      (e: LayoutChangeEvent) => {
        const h = e.nativeEvent.layout.height;
        if (h > 0) onMeasureHeight(cardId, h);
      },
      [cardId, onMeasureHeight]
    );

    const handleToggle = useCallback(() => {
      onToggleCard(cardId);
    }, [cardId, onToggleCard]);

    const panGesture = Gesture.Pan()
      .minDistance(2)
      .onStart(() => {
        'worklet';
        activeIdSv.value = cardId;
        dragTranslationYSv.value = 0;
        runOnJS(onDragStart)();
      })
      .onUpdate((e) => {
        'worklet';
        dragTranslationYSv.value = e.translationY;

        const naturalOrder = naturalOrderSv.value;
        const heights = heightsSv.value;
        let naturalTop = 0;
        for (let i = 0; i < naturalOrder.length; i++) {
          const item = naturalOrder[i];
          if (item === cardId) break;
          naturalTop += (heights[item] ?? 220) + ITEM_GAP;
        }

        const myHeight = heights[cardId] ?? 220;
        const dragCenterY = naturalTop + e.translationY + myHeight / 2;

        const currentSlots = slotsSv.value;
        const activeSlotIdx = currentSlots.indexOf(cardId);
        if (activeSlotIdx === -1) return;

        let cursorY = 0;
        let targetIdx = currentSlots.length - 1;
        for (let i = 0; i < currentSlots.length; i++) {
          const slotId = currentSlots[i];
          const slotH = heights[slotId] ?? 220;
          if (dragCenterY < cursorY + slotH / 2 + ITEM_GAP / 2) {
            targetIdx = i;
            break;
          }
          cursorY += slotH + ITEM_GAP;
        }

        if (targetIdx !== activeSlotIdx) {
          const updated = [...currentSlots];
          const [moved] = updated.splice(activeSlotIdx, 1);
          updated.splice(targetIdx, 0, moved);
          slotsSv.value = updated;
          runOnJS(onDragSwapHaptic)();
        }
      })
      .onEnd(() => {
        'worklet';
        const finalOrder = [...slotsSv.value];
        naturalOrderSv.value = finalOrder;
        activeIdSv.value = null;
        dragTranslationYSv.value = 0;
        runOnJS(onDragEndCommit)(finalOrder);
      })
      .onFinalize(() => {
        'worklet';
        if (activeIdSv.value === cardId) {
          const finalOrder = [...slotsSv.value];
          naturalOrderSv.value = finalOrder;
          activeIdSv.value = null;
          dragTranslationYSv.value = 0;
          runOnJS(onDragEndCommit)(finalOrder);
        }
      });

    const rotDir = index % 2 === 0 ? 1 : -1;
    const xDir = index % 3 === 0 ? -1 : 1;
    const yDir = index % 2 === 0 ? -1 : 1;

    const animatedStyle = useAnimatedStyle(() => {
      const isActive = activeIdSv.value === cardId;
      const isAnyDragging = activeIdSv.value !== null;

      if (isActive) {
        return {
          zIndex: 999,
          elevation: 12,
          shadowColor: '#0F172A',
          shadowOpacity: 0.16,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: 8 },
          transform: [
            { translateX: 0 },
            { translateY: dragTranslationYSv.value },
            { rotate: '0deg' },
            { scale: withSpring(1.02, SPRING_CONFIG) },
          ],
        };
      }

      let shiftY = 0;
      if (isAnyDragging) {
        const naturalOrder = naturalOrderSv.value;
        const slots = slotsSv.value;
        const heights = heightsSv.value;
        let natY = 0;
        for (let i = 0; i < naturalOrder.length; i++) {
          if (naturalOrder[i] === cardId) break;
          natY += (heights[naturalOrder[i]] ?? 220) + ITEM_GAP;
        }
        let tgtY = 0;
        for (let i = 0; i < slots.length; i++) {
          if (slots[i] === cardId) break;
          tgtY += (heights[slots[i]] ?? 220) + ITEM_GAP;
        }
        shiftY = tgtY - natY;
      }

      const w = wobbleSv.value;
      return {
        zIndex: 1,
        elevation: 0,
        shadowOpacity: 0,
        transform: [
          { translateX: w * xDir * 2.4 },
          {
            translateY:
              (isAnyDragging ? withSpring(shiftY, SPRING_CONFIG) : 0) +
              w * yDir * 1.4,
          },
          { rotate: `${w * rotDir * 1.0}deg` },
          { scale: 1 },
        ],
      };
    }, [cardId, rotDir, xDir, yDir]);

    const cardLabel =
      cardId === 'dayByDay'
        ? ctx.period === 'week'
          ? 'Day by day'
          : ctx.period === 'month'
            ? 'Week by week'
            : 'Month by month'
        : PROGRESS_CARD_LABELS[cardId];

    return (
      <Animated.View
        onLayout={handleLayout}
        style={[styles.editCardShell, !enabled && styles.editCardDisabled, animatedStyle]}
      >
        <View style={styles.editTopRow}>
          <Text style={styles.editCardTitle}>{cardLabel}</Text>
          <View style={styles.editControlsRight}>
            <Switch
              value={enabled}
              onValueChange={handleToggle}
              trackColor={{ false: '#E2E8F0', true: accentPrimary }}
              thumbColor="#FFFFFF"
              ios_backgroundColor="#E2E8F0"
            />
            <GestureDetector gesture={panGesture}>
              <View style={styles.gripHitArea} collapsable={false}>
                <SixDotGrip />
              </View>
            </GestureDetector>
          </View>
        </View>

        <View
          pointerEvents="none"
          style={[styles.innerPreviewWrap, !enabled && { opacity: 0.42 }]}
        >
          <ProgressCardRenderer cardId={cardId} ctx={ctx} />
        </View>
      </Animated.View>
    );
  }
);

interface StackProps {
  orderedCardIds: ProgressCardId[];
  visibleCards: Record<ProgressCardId, boolean>;
  ctx: ProgressCardRenderContext;
  onToggleCard: (id: ProgressCardId) => void;
  onReorderCards: (newOrder: ProgressCardId[]) => void;
  onDragActiveChange: (isDragging: boolean) => void;
}

/**
 * In-place wobbling + GPU-driven Reanimated drag-and-drop card customizer stack.
 * Smooth 60/120 FPS UI-thread positioning without JS thread blocking or LayoutAnimation.
 */
export const StatsCustomizeEditStack: React.FC<StackProps> = React.memo(
  ({
    orderedCardIds,
    visibleCards,
    ctx,
    onToggleCard,
    onReorderCards,
    onDragActiveChange,
  }) => {
    const accentColor = useSettingsStore((s) => s.accentColor);
    const accent = ACCENT_PALETTES[accentColor];

    const wobbleSv = useSharedValue(0);
    const naturalOrderSv = useSharedValue<ProgressCardId[]>(orderedCardIds);
    const slotsSv = useSharedValue<ProgressCardId[]>(orderedCardIds);
    const heightsSv = useSharedValue<Record<string, number>>({});
    const activeIdSv = useSharedValue<ProgressCardId | null>(null);
    const dragTranslationYSv = useSharedValue(0);

    useEffect(() => {
      if (activeIdSv.value === null) {
        naturalOrderSv.value = orderedCardIds;
        slotsSv.value = orderedCardIds;
      }
    }, [orderedCardIds, activeIdSv, naturalOrderSv, slotsSv]);

    useEffect(() => {
      // Single tactile readiness shake on enter, then settle cleanly at 0
      wobbleSv.value = 0;
      wobbleSv.value = withSequence(
        withTiming(1, { duration: 65, easing: Easing.out(Easing.quad) }),
        withTiming(-1, { duration: 90, easing: Easing.inOut(Easing.sin) }),
        withTiming(0.6, { duration: 85, easing: Easing.inOut(Easing.sin) }),
        withTiming(-0.35, { duration: 75, easing: Easing.inOut(Easing.sin) }),
        withSpring(0, { damping: 14, stiffness: 260, mass: 0.6 })
      );
      return () => {
        cancelAnimation(wobbleSv);
      };
    }, [wobbleSv]);

    const handleMeasureHeight = useCallback(
      (id: ProgressCardId, height: number) => {
        const curr = heightsSv.value;
        if (Math.abs((curr[id] ?? 0) - height) > 1) {
          heightsSv.value = { ...curr, [id]: height };
        }
      },
      [heightsSv]
    );

    const handleDragStart = useCallback(() => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      onDragActiveChange(true);
    }, [onDragActiveChange]);

    const handleDragSwapHaptic = useCallback(() => {
      Haptics.selectionAsync();
    }, []);

    const handleDragEndCommit = useCallback(
      (nextOrder: ProgressCardId[]) => {
        onDragActiveChange(false);
        onReorderCards(nextOrder);
      },
      [onDragActiveChange, onReorderCards]
    );

    return (
      <View style={styles.stackWrap}>
        {orderedCardIds.map((cardId, idx) => (
          <EditableStatsCardRow
            key={cardId}
            cardId={cardId}
            index={idx}
            enabled={Boolean(visibleCards[cardId])}
            accentPrimary={accent.primary}
            ctx={ctx}
            wobbleSv={wobbleSv}
            naturalOrderSv={naturalOrderSv}
            slotsSv={slotsSv}
            heightsSv={heightsSv}
            activeIdSv={activeIdSv}
            dragTranslationYSv={dragTranslationYSv}
            onToggleCard={onToggleCard}
            onMeasureHeight={handleMeasureHeight}
            onDragStart={handleDragStart}
            onDragSwapHaptic={handleDragSwapHaptic}
            onDragEndCommit={handleDragEndCommit}
          />
        ))}
      </View>
    );
  }
);

/**
 * Bottom trigger button (`:::: Customize cards`) that switches Progress into Edit Mode.
 */
export const StatsCustomizeButton: React.FC<{ onPress: () => void }> = React.memo(({ onPress }) => (
  <TouchableOpacity style={styles.customizeBtn} onPress={onPress} activeOpacity={0.7}>
    <View style={styles.gripGrid}>
      {[0, 1, 2].map((r) => (
        <View key={r} style={styles.gripRow}>
          <View style={styles.gripDot} />
          <View style={styles.gripDot} />
        </View>
      ))}
    </View>
    <Text style={styles.customizeText}>Customize cards</Text>
  </TouchableOpacity>
));

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  bannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bannerText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  doneBtn: {
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  doneBtnText: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  stackWrap: {
    width: '100%',
  },
  editCardShell: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingTop: 12,
    paddingHorizontal: 12,
    paddingBottom: 2,
    marginBottom: ITEM_GAP,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  editCardDisabled: {
    backgroundColor: '#F8FAFC',
    borderColor: '#E2E8F0',
  },
  editTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    paddingBottom: 8,
  },
  editCardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  editControlsRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  gripHitArea: {
    paddingHorizontal: 6,
    paddingVertical: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gripGrid: {
    gap: 3,
  },
  gripRow: {
    flexDirection: 'row',
    gap: 3,
  },
  gripDot: {
    width: 3.5,
    height: 3.5,
    borderRadius: 2,
    backgroundColor: '#64748B',
  },
  innerPreviewWrap: {
    marginBottom: -4,
  },
  customizeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 14,
    marginTop: 4,
  },
  customizeText: {
    fontSize: 14.5,
    fontWeight: '600',
    color: '#475569',
  },
});
