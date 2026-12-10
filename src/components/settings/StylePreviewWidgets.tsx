import React, { useMemo, useRef, useEffect, useState } from 'react';
import { View, StyleSheet, Pressable, PanResponder, ViewStyle } from 'react-native';
import { Text } from '../common/ThemedText';
import Animated, {
  AnimatedStyle,
  SharedValue,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolate,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path, Rect } from 'react-native-svg';
import {
  ACCENT_PALETTES,
  AccentColorKey,
  BackgroundPatternType,
  CORNER_RADIUS_LABELS,
  CORNER_RADIUS_VALUES,
} from '../../features/settings/stores/settingsStore';
import { CardPatternBackdrop } from '../home/CardPatternBackdrop';

interface BackgroundPatternCardProps {
  selectedPattern: BackgroundPatternType;
  accentColor: AccentColorKey;
  radiusLevel?: number;
  liveRadiusPos?: SharedValue<number>;
  onSelectPattern: (pattern: BackgroundPatternType) => void;
}

const PREVIEW_LINES = Array.from({ length: 46 }, (_, i) => {
  const x = i * 5 - 110;
  return `M ${x} 105 L ${x + 110} -5`;
}).join(' ');

const PREVIEW_GRID =
  Array.from({ length: 12 }, (_, i) => `M ${i * 9} 0 V 100 M 0 ${i * 9} H 100`).join(' ');

const PREVIEW_DOTS_PATH = Array.from({ length: 11 })
  .flatMap((_, r) =>
    Array.from({ length: 11 }).map((__, c) => {
      const cx = 5 + c * 9;
      const cy = 5 + r * 9;
      return `M${cx - 1},${cy}a1,1 0 1,0 2,0a1,1 0 1,0 -2,0`;
    })
  )
  .join('');

const PatternTileButton: React.FC<{
  pattern: BackgroundPatternType;
  isActive: boolean;
  accentPrimary: string;
  accentTint: string;
  tileRadiusAnimStyle?: AnimatedStyle<ViewStyle>;
  onPress: () => void;
}> = React.memo(({ pattern, isActive, accentPrimary, accentTint, tileRadiusAnimStyle, onPress }) => {
  const tileScale = useSharedValue(isActive ? 1.02 : 1);
  const checkScale = useSharedValue(isActive ? 1 : 0);

  useEffect(() => {
    tileScale.value = withSpring(isActive ? 1.02 : 1, { damping: 18, stiffness: 320 });
    checkScale.value = withSpring(isActive ? 1 : 0, { damping: 16, stiffness: 340 });
  }, [isActive, tileScale, checkScale]);

  const tileAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: tileScale.value }],
  }));

  const checkAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
    opacity: checkScale.value,
  }));

  return (
    <Pressable
      style={styles.patternPressable}
      onPressIn={() => {
        tileScale.value = withTiming(0.94, { duration: 60 });
      }}
      onPressOut={() => {
        tileScale.value = withSpring(isActive ? 1.02 : 1, { damping: 18, stiffness: 320 });
      }}
      onPress={onPress}
    >
      <Animated.View
        style={[
          styles.patternTile,
          { backgroundColor: isActive ? accentTint : '#F3F4F8' },
          isActive && { borderColor: accentPrimary, borderWidth: 1.5 },
          tileAnimStyle,
          tileRadiusAnimStyle,
        ]}
      >
        <Svg width="100%" height="100%" viewBox="0 0 100 100" style={StyleSheet.absoluteFill}>
          {pattern === 'lines' && (
            <Path
              d={PREVIEW_LINES}
              stroke={isActive ? 'rgba(99,102,241,0.18)' : 'rgba(148,163,184,0.22)'}
              strokeWidth="1.2"
            />
          )}
          {pattern === 'grid' && (
            <>
              <Path d={PREVIEW_GRID} stroke="rgba(148,163,184,0.25)" strokeWidth="1" />
              <Rect x="42" y="14" width="14" height="14" fill="rgba(148,163,184,0.22)" />
            </>
          )}
          {pattern === 'dots' && (
            <Path d={PREVIEW_DOTS_PATH} fill="rgba(148,163,184,0.35)" />
          )}
        </Svg>

        <Animated.View
          style={[styles.activeCheckCircle, { backgroundColor: accentPrimary }, checkAnimStyle]}
        >
          <Ionicons name="checkmark" size={14} color="#FFFFFF" />
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
});

/**
 * Interactive 3-Pattern Picker Card (Lines · Grid · Dots)
 */
export const BackgroundPatternCard: React.FC<BackgroundPatternCardProps> = React.memo(({
  selectedPattern,
  accentColor,
  radiusLevel = 3,
  liveRadiusPos,
  onSelectPattern,
}) => {
  const accent = ACCENT_PALETTES[accentColor];
  const fallbackPos = useSharedValue(Math.max(0, Math.min(6, radiusLevel)));
  const activePos = liveRadiusPos ?? fallbackPos;

  useEffect(() => {
    if (!liveRadiusPos) {
      fallbackPos.value = withSpring(Math.max(0, Math.min(6, radiusLevel)), {
        damping: 20,
        stiffness: 320,
        mass: 0.7,
      });
    }
  }, [radiusLevel, liveRadiusPos, fallbackPos]);

  const outerCardAnimStyle = useAnimatedStyle(() => ({
    borderRadius: interpolate(activePos.value, INPUT_STEPS, OUTER_CARD_RADIUS_SCALE),
  }));

  const tileRadiusAnimStyle = useAnimatedStyle(() => ({
    borderRadius: interpolate(activePos.value, INPUT_STEPS, CANVAS_RADIUS_SCALE),
  }));

  const iconPillAnimStyle = useAnimatedStyle(() => ({
    borderRadius: Math.max(3, Math.round(interpolate(activePos.value, INPUT_STEPS, CARD_RADIUS_SCALE) * 0.6)),
  }));

  return (
    <Animated.View style={[styles.card, outerCardAnimStyle]}>
      <CardPatternBackdrop />

      <View style={styles.headerRow}>
        <Animated.View style={[styles.iconPill, iconPillAnimStyle]}>
          <Ionicons name="grid-outline" size={19} color="#1E293B" />
        </Animated.View>
        <View>
          <Text style={styles.cardTitle}>Background Pattern</Text>
          <Text style={styles.cardSubtitle}>Card background patterns</Text>
        </View>
      </View>

      <View style={styles.patternsRow}>
        {(['lines', 'grid', 'dots'] as BackgroundPatternType[]).map((pattern) => (
          <PatternTileButton
            key={pattern}
            pattern={pattern}
            isActive={selectedPattern === pattern}
            accentPrimary={accent.primary}
            accentTint={accent.tint}
            tileRadiusAnimStyle={tileRadiusAnimStyle}
            onPress={() => onSelectPattern(pattern)}
          />
        ))}
      </View>
    </Animated.View>
  );
});

interface CornerRadiusCardProps {
  radiusLevel: number;
  accentColor: AccentColorKey;
  liveRadiusPos?: SharedValue<number>;
  onChangeLevel: (level: number) => void;
}

const INPUT_STEPS = [0, 1, 2, 3, 4, 5, 6];
const CARD_RADIUS_SCALE = [...CORNER_RADIUS_VALUES];
const OUTER_CARD_RADIUS_SCALE = [6, 10, 16, 22, 26, 30, 34];
const CANVAS_RADIUS_SCALE = [4, 8, 12, 16, 20, 24, 28];

/**
 * Interactive Corner Radius Live Preview + 120 FPS UI-Thread 7-Notch Snap Slider
 */
export const CornerRadiusCard: React.FC<CornerRadiusCardProps> = React.memo(({
  radiusLevel,
  accentColor,
  liveRadiusPos,
  onChangeLevel,
}) => {
  const accent = ACCENT_PALETTES[accentColor];
  const clamped = Math.max(0, Math.min(6, radiusLevel));
  const [displayStep, setDisplayStep] = useState(clamped);

  const trackWidthSv = useSharedValue(280);
  const internalPos = useSharedValue(clamped);
  const sliderPos = liveRadiusPos ?? internalPos;
  const thumbScale = useSharedValue(1);
  const lastStepRef = useRef(clamped);

  useEffect(() => {
    setDisplayStep(clamped);
    lastStepRef.current = clamped;
    sliderPos.value = withSpring(clamped, { damping: 20, stiffness: 320, mass: 0.7 });
  }, [clamped, sliderPos]);

  const outerCardAnimStyle = useAnimatedStyle(() => ({
    borderRadius: interpolate(sliderPos.value, INPUT_STEPS, OUTER_CARD_RADIUS_SCALE),
  }));

  const iconPillAnimStyle = useAnimatedStyle(() => ({
    borderRadius: Math.max(3, Math.round(interpolate(sliderPos.value, INPUT_STEPS, CARD_RADIUS_SCALE) * 0.6)),
  }));

  const canvasAnimStyle = useAnimatedStyle(() => ({
    borderRadius: interpolate(sliderPos.value, INPUT_STEPS, CANVAS_RADIUS_SCALE),
  }));

  const cardAnimStyle = useAnimatedStyle(() => ({
    borderRadius: interpolate(sliderPos.value, INPUT_STEPS, CARD_RADIUS_SCALE),
  }));

  const leafAnimStyle = useAnimatedStyle(() => {
    const r = Math.max(3, Math.round(interpolate(sliderPos.value, INPUT_STEPS, CARD_RADIUS_SCALE) * 0.45));
    return { borderRadius: r };
  });

  const checkAnimStyle = useAnimatedStyle(() => {
    const r = Math.max(3, Math.round(interpolate(sliderPos.value, INPUT_STEPS, CARD_RADIUS_SCALE) * 0.35));
    return { borderRadius: r };
  });

  const btnAnimStyle = useAnimatedStyle(() => {
    const r = Math.max(4, Math.round(interpolate(sliderPos.value, INPUT_STEPS, CARD_RADIUS_SCALE) * 0.8));
    return { borderRadius: r };
  });

  const chipAnimStyle = useAnimatedStyle(() => {
    const r = Math.max(4, Math.round(interpolate(sliderPos.value, INPUT_STEPS, CARD_RADIUS_SCALE) * 0.52));
    return { borderRadius: r };
  });

  const thumbAnimStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: (sliderPos.value / 6) * trackWidthSv.value },
      { scale: thumbScale.value },
    ],
  }));

  const updateFromTouchX = (x: number, snap: boolean) => {
    const w = Math.max(trackWidthSv.value, 1);
    const continuous = Math.max(0, Math.min(6, (x / w) * 6));
    const step = Math.round(continuous);

    if (snap) {
      sliderPos.value = withSpring(step, { damping: 20, stiffness: 340, mass: 0.7 });
      thumbScale.value = withSpring(1, { damping: 18, stiffness: 320 });
      onChangeLevel(step);
    } else {
      sliderPos.value = continuous;
      if (step !== lastStepRef.current) {
        lastStepRef.current = step;
        setDisplayStep(step);
      }
    }
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: (evt) => {
          thumbScale.value = withTiming(1.14, { duration: 60 });
          updateFromTouchX(evt.nativeEvent.locationX, false);
        },
        onPanResponderMove: (evt) => {
          updateFromTouchX(evt.nativeEvent.locationX, false);
        },
        onPanResponderRelease: (evt) => {
          updateFromTouchX(evt.nativeEvent.locationX, true);
        },
        onPanResponderTerminate: (evt) => {
          updateFromTouchX(evt.nativeEvent.locationX, true);
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [onChangeLevel]
  );

  const label = CORNER_RADIUS_LABELS[displayStep] || 'Smooth';

  return (
    <Animated.View style={[styles.card, outerCardAnimStyle]}>
      <CardPatternBackdrop />

      <View style={styles.headerRow}>
        <Animated.View style={[styles.iconPill, iconPillAnimStyle]}>
          <Ionicons name="scan-outline" size={19} color="#1E293B" />
        </Animated.View>
        <View>
          <Text style={styles.cardTitle}>Corner Radius</Text>
          <Text style={styles.cardSubtitle}>{label}</Text>
        </View>
      </View>

      {/* Live 120 FPS Morphing Preview Container */}
      <Animated.View style={[styles.previewCanvas, canvasAnimStyle]}>
        <Animated.View style={[styles.previewHabitCard, cardAnimStyle]}>
          <Animated.View style={[styles.previewLeafBox, leafAnimStyle, { backgroundColor: accent.tint }]}>
            <Ionicons name="leaf-outline" size={18} color={accent.primary} />
          </Animated.View>
          <View style={styles.previewLines}>
            <View style={styles.skeletonLg} />
            <View style={styles.skeletonSm} />
          </View>
          <Animated.View style={[styles.previewCheckBox, checkAnimStyle, { backgroundColor: accent.primary }]}>
            <Ionicons name="checkmark" size={14} color="#FFFFFF" />
          </Animated.View>
        </Animated.View>

        <View style={styles.previewControlsRow}>
          <Animated.View style={[styles.previewBtn, btnAnimStyle, { backgroundColor: accent.primary }]}>
            <Text style={styles.previewBtnText}>Button</Text>
          </Animated.View>
          <Animated.View style={[styles.previewChip, chipAnimStyle]}>
            <Text style={styles.previewChipText}>Chip</Text>
          </Animated.View>
        </View>
      </Animated.View>

      {/* 7-Step UI-Thread Snap Slider */}
      <View
        style={styles.sliderTouchZone}
        onLayout={(e) => {
          trackWidthSv.value = e.nativeEvent.layout.width;
        }}
        {...panResponder.panHandlers}
      >
        <View style={styles.sliderTrack} />
        <View style={styles.ticksRow} pointerEvents="none">
          {INPUT_STEPS.map((idx) => (
            <View key={idx} style={styles.tickDot} />
          ))}
        </View>
        <Animated.View style={[styles.sliderThumb, thumbAnimStyle]} pointerEvents="none" />
      </View>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#ECEFF6',
    borderBottomWidth: 2,
    borderBottomColor: '#E3E8F5',
    padding: 16,
    marginHorizontal: 16,
    marginTop: 18,
    overflow: 'hidden',
    shadowColor: '#1E293B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 1.5,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    marginBottom: 16,
  },
  iconPill: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#F2F3F8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardTitle: { fontSize: 16, fontWeight: '600', color: '#0F172A' },
  cardSubtitle: { fontSize: 13, color: '#64748B', marginTop: 2 },
  patternsRow: { flexDirection: 'row', gap: 12 },
  patternPressable: { flex: 1 },
  patternTile: {
    aspectRatio: 1,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E8F0',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  activeCheckCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewCanvas: {
    backgroundColor: '#F0F1F6',
    borderRadius: 16,
    padding: 14,
    marginBottom: 20,
  },
  previewHabitCard: {
    backgroundColor: '#FFFFFF',
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  previewLeafBox: {
    width: 34,
    height: 34,
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewLines: { flex: 1, marginLeft: 12, gap: 6 },
  skeletonLg: { width: '68%', height: 8, borderRadius: 4, backgroundColor: '#CBD5E1' },
  skeletonSm: { width: '42%', height: 7, borderRadius: 3.5, backgroundColor: '#E2E8F0' },
  previewCheckBox: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewControlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  previewBtn: {
    flex: 1,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
  previewChip: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewChipText: { color: '#0F172A', fontSize: 13.5, fontWeight: '500' },
  sliderTouchZone: {
    height: 32,
    justifyContent: 'center',
    marginHorizontal: 8,
    position: 'relative',
  },
  sliderTrack: {
    height: 2,
    backgroundColor: '#CBD5E1',
    borderRadius: 1,
  },
  ticksRow: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tickDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#475569',
  },
  sliderThumb: {
    position: 'absolute',
    left: 0,
    width: 28,
    height: 18,
    borderRadius: 9,
    marginLeft: -14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.14,
    shadowRadius: 3,
    elevation: 2,
  },
});
