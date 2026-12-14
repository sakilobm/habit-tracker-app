import React, { useCallback, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Pressable,
  LayoutChangeEvent,
} from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  SharedValue,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  withRepeat,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { usePanGesture, GestureDetector } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '../common/ThemedText';
import {
  ACCENT_PALETTES,
  useSettingsStore,
} from '../../features/settings/stores/settingsStore';
import {
  PROGRESS_CARD_LABELS,
  ProgressCardId,
  ProgressPeriod,
} from '../../features/stats/hooks/useProgressStats';
import {
  ProgressCardRenderContext,
  ProgressCardRenderer,
} from './ProgressCardRenderer';
import { useProgressiveMount } from '../../hooks/useProgressiveMount';

const ITEM_GAP = 4;
const SPRING_CONFIG = { damping: 24, stiffness: 320, mass: 0.55 };

interface BannerProps {
  period: ProgressPeriod;
  enabledCount: number;
  totalCount: number;
  onDone: () => void;
}

/**
 * Sticky accent edit-mode banner with the curved rounded sheet lip matching the Progress customize UI.
 */
export const StatsEditBanner: React.FC<BannerProps> = React.memo(
  ({ period, enabledCount, totalCount, onDone }) => {
    const accentColor = useSettingsStore((s) => s.accentColor);
    const accent = ACCENT_PALETTES[accentColor];

    return (
      <Animated.View
        entering={FadeIn.duration(200)}
        style={[styles.bannerOuter, { backgroundColor: accent.primary }]}
      >
        <View style={styles.bannerRow}>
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
        <View style={styles.curvedSheetLip} />
      </Animated.View>
    );
  }
);

/**
 * Zero-overhead pill toggle (no extra Reanimated worklet registration per card).
 */
const FastPillToggle: React.FC<{
  value: boolean;
  accentColor: string;
  onToggle: () => void;
}> = React.memo(({ value, accentColor, onToggle }) => (
  <Pressable
    onPress={onToggle}
    hitSlop={8}
    style={[
      styles.pillTrack,
      {
        backgroundColor: value ? accentColor : '#CBD5E1',
        alignItems: value ? 'flex-end' : 'flex-start',
      },
    ]}
  >
    <View style={styles.pillThumb} />
  </Pressable>
));

/**
 * 6-dot tactile drag grip matching the Progress edit-mode handle.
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
  isEditMode: boolean;
  enabled: boolean;
  accentPrimary: string;
  ctx: ProgressCardRenderContext;
  floatClockSv: SharedValue<number>;
  floatAmpSv: SharedValue<number>;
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

const UnifiedStatsCardRow: React.FC<CardRowProps> = React.memo(
  ({
    cardId,
    index,
    isEditMode,
    enabled,
    accentPrimary,
    ctx,
    floatClockSv,
    floatAmpSv,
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
        if (!isEditMode) return;
        const h = e.nativeEvent.layout.height;
        if (h > 0) onMeasureHeight(cardId, h);
      },
      [cardId, isEditMode, onMeasureHeight]
    );

    const handleToggle = useCallback(() => {
      onToggleCard(cardId);
    }, [cardId, onToggleCard]);

    const panGesture = usePanGesture({
      enabled: isEditMode,
      minDistance: 2,
      onActivate: () => {
        'worklet';
        activeIdSv.value = cardId;
        dragTranslationYSv.value = 0;
        scheduleOnRN(onDragStart);
      },
      onUpdate: (e) => {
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
          scheduleOnRN(onDragSwapHaptic);
        }
      },
      onDeactivate: () => {
        'worklet';
        const finalOrder = [...slotsSv.value];
        const prevOrder = naturalOrderSv.value;
        let didChange = finalOrder.length !== prevOrder.length;
        if (!didChange) {
          for (let i = 0; i < finalOrder.length; i++) {
            if (finalOrder[i] !== prevOrder[i]) {
              didChange = true;
              break;
            }
          }
        }
        naturalOrderSv.value = finalOrder;
        activeIdSv.value = null;
        dragTranslationYSv.value = 0;
        scheduleOnRN(onDragEndCommit, didChange ? finalOrder : prevOrder);
      },
      onFinalize: () => {
        'worklet';
        if (activeIdSv.value === cardId) {
          const finalOrder = [...slotsSv.value];
          naturalOrderSv.value = finalOrder;
          activeIdSv.value = null;
          dragTranslationYSv.value = 0;
          scheduleOnRN(onDragEndCommit, finalOrder);
        }
      },
    });

    // Staggered wave phases for slow continuous boat-on-sea rocking motion
    const phaseY = index * 0.65;
    const phaseX = index * 0.85;
    const phaseRot = index * 1.1;

    const animatedStyle = useAnimatedStyle(() => {
      const isActive = activeIdSv.value === cardId;
      const isAnyDragging = activeIdSv.value !== null;

      if (isActive) {
        return {
          zIndex: 999,
          transform: [
            { translateX: 0 },
            { translateY: dragTranslationYSv.value },
            { rotate: '0deg' },
            { scale: 1.02 },
          ],
        };
      }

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
        const shiftY = tgtY - natY;
        return {
          zIndex: 1,
          transform: [
            { translateX: 0 },
            { translateY: withSpring(shiftY, SPRING_CONFIG) },
            { rotate: '0deg' },
            { scale: 1 },
          ],
        };
      }

      const amp = floatAmpSv.value;
      if (amp > 0.001) {
        const theta = floatClockSv.value * Math.PI * 2;
        return {
          zIndex: 1,
          transform: [
            { translateX: Math.sin(theta * 0.5 + phaseX) * 1.6 * amp },
            { translateY: Math.sin(theta + phaseY) * 2.8 * amp },
            { rotate: `${Math.sin(theta * 0.5 + phaseRot) * 0.72 * amp}deg` },
            { scale: 1 },
          ],
        };
      }

      return {
        zIndex: 1,
        transform: [
          { translateX: 0 },
          { translateY: 0 },
          { rotate: '0deg' },
          { scale: 1 },
        ],
      };
    });

    const cardLabel =
      cardId === 'dayByDay' ? 'Trend' : PROGRESS_CARD_LABELS[cardId];

    return (
      <Animated.View
        onLayout={handleLayout}
        style={[isEditMode ? styles.editCardShell : styles.viewCardShell, animatedStyle]}
      >
        {isEditMode && (
          <View style={styles.editTopRow}>
            <Text style={[styles.editCardTitle, !enabled && styles.editCardTitleDisabled]}>
              {cardLabel}
            </Text>
            <View style={styles.editControlsRight}>
              <FastPillToggle
                value={enabled}
                accentColor={accentPrimary}
                onToggle={handleToggle}
              />
              <GestureDetector gesture={panGesture}>
                <View style={styles.gripHitArea} collapsable={false}>
                  <SixDotGrip />
                </View>
              </GestureDetector>
            </View>
          </View>
        )}

        <View
          pointerEvents={isEditMode ? 'none' : 'auto'}
          style={isEditMode && !enabled ? styles.disabledPreview : undefined}
        >
          <ProgressCardRenderer cardId={cardId} ctx={ctx} />
        </View>
      </Animated.View>
    );
  }
);

interface StackProps {
  isEditMode: boolean;
  orderedCardIds: ProgressCardId[];
  visibleCards: Record<ProgressCardId, boolean>;
  ctx: ProgressCardRenderContext;
  onToggleCard: (id: ProgressCardId) => void;
  onReorderCards: (newOrder: ProgressCardId[]) => void;
  onDragActiveChange: (isDragging: boolean) => void;
}

/**
 * Persistent zero-unmount Progress card stack supporting both View Mode and Edit Mode.
 * Keeping cards mounted eliminates SVG unmount/remount lag when entering or exiting Customize mode,
 * while driving calm boat-on-sea floating and drag-and-drop completely on the UI thread.
 */
export const StatsCustomizeEditStack: React.FC<StackProps> = React.memo(
  ({
    isEditMode,
    orderedCardIds,
    visibleCards,
    ctx,
    onToggleCard,
    onReorderCards,
    onDragActiveChange,
  }) => {
    const accentColor = useSettingsStore((s) => s.accentColor);
    const accent = ACCENT_PALETTES[accentColor];

    const heightsMapRef = useRef<Record<string, number>>({});
    const floatClockSv = useSharedValue(0);
    const floatAmpSv = useSharedValue(0);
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
      if (isEditMode) {
        floatClockSv.value = 0;
        floatClockSv.value = withRepeat(
          withTiming(2, { duration: 5400, easing: Easing.linear }),
          -1,
          false
        );
        floatAmpSv.value = withTiming(1, {
          duration: 340,
          easing: Easing.out(Easing.cubic),
        });
      } else {
        floatAmpSv.value = withTiming(0, { duration: 160 });
        cancelAnimation(floatClockSv);
        activeIdSv.value = null;
        dragTranslationYSv.value = 0;
      }
      return () => {
        cancelAnimation(floatClockSv);
      };
    }, [isEditMode, floatClockSv, floatAmpSv, activeIdSv, dragTranslationYSv]);

    const handleMeasureHeight = useCallback((id: ProgressCardId, height: number) => {
      heightsMapRef.current[id] = height;
    }, []);

    const handleDragStart = useCallback(() => {
      heightsSv.value = { ...heightsMapRef.current };
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      onDragActiveChange(true);
    }, [heightsSv, onDragActiveChange]);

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

    const renderedCount = useProgressiveMount(orderedCardIds.length, {
      initial: 4,
      batchSize: 5,
    });
    const effectiveLimit = isEditMode ? orderedCardIds.length : renderedCount;

    return (
      <View style={styles.stackWrap}>
        {orderedCardIds.slice(0, effectiveLimit).map((cardId, idx) => {
          const enabled = Boolean(visibleCards[cardId]);
          if (!isEditMode && !enabled) return null;

          return (
            <UnifiedStatsCardRow
              key={cardId}
              cardId={cardId}
              index={idx}
              isEditMode={isEditMode}
              enabled={enabled}
              accentPrimary={accent.primary}
              ctx={ctx}
              floatClockSv={floatClockSv}
              floatAmpSv={floatAmpSv}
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
          );
        })}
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
  bannerOuter: {
    width: '100%',
  },
  bannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 12,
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
  curvedSheetLip: {
    height: 16,
    backgroundColor: '#F6F7FB',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  stackWrap: {
    width: '100%',
  },
  viewCardShell: {
    backgroundColor: 'transparent',
  },
  editCardShell: {
    backgroundColor: 'transparent',
    paddingTop: 2,
    marginBottom: ITEM_GAP,
  },
  editCardTitleDisabled: {
    color: '#94A3B8',
  },
  editTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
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
    gap: 14,
  },
  pillTrack: {
    width: 44,
    height: 26,
    borderRadius: 13,
    padding: 2,
    justifyContent: 'center',
  },
  pillThumb: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#FFFFFF',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.16,
    shadowRadius: 2,
    elevation: 2,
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
  disabledPreview: {
    opacity: 0.42,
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
