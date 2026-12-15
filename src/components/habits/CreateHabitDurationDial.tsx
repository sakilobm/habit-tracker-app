import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withSpring,
} from 'react-native-reanimated';
import { usePanGesture, GestureDetector } from 'react-native-gesture-handler';
import { scheduleOnRN } from 'react-native-worklets';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '../common/ThemedText';
import {
  formatMinutesCompact,
  GoalComparator,
  QUICK_DURATION_PRESETS,
} from '../../features/habits/constants/habitCreationData';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedLine = Animated.createAnimatedComponent(Line);

const DIAL_SIZE = 248;
const CENTER = DIAL_SIZE / 2;
const ARC_R = 54;
const ARC_STROKE = 30;
const ARC_CIRC = 2 * Math.PI * ARC_R;
const STEM_START_R = 39;
const KNOB_R = 60;
const CARDINAL_R = 88;

interface DialProps {
  minutes: number;
  comparator: GoalComparator;
  accentPrimary: string;
  accentSoft: string;
  accentTint: string;
  showComparatorDropdown?: boolean;
  onSetDialMinutes: (mins: number) => void;
  onSelectTotalMinutes: (mins: number) => void;
  onChangeDelta: (delta: number) => void;
  onCycleComparator: () => void;
}

const COMPARATOR_LABELS: Record<GoalComparator, string> = {
  at_least: '≥  At least',
  exact: '=  Equal to',
  at_most: '≤  At most',
  less_than: '<  Less than',
  greater_than: '>  Greater than',
};

const SPRING_CFG = { damping: 22, stiffness: 280, mass: 0.65 };

/**
 * Memoized static 60-tick outer ring so ticks never re-render while scrubbing.
 */
const StaticDialTicks: React.FC = React.memo(() => {
  const ticks = useMemo(() => {
    const items: { x1: number; y1: number; x2: number; y2: number; major: boolean }[] = [];
    for (let i = 0; i < 60; i++) {
      const angle = ((i * 6 - 90) * Math.PI) / 180;
      const major = i % 5 === 0;
      const outerR = 114;
      const innerR = major ? 102 : 107;
      items.push({
        x1: CENTER + Math.cos(angle) * innerR,
        y1: CENTER + Math.sin(angle) * innerR,
        x2: CENTER + Math.cos(angle) * outerR,
        y2: CENTER + Math.sin(angle) * outerR,
        major,
      });
    }
    return items;
  }, []);

  return (
    <>
      {ticks.map((t, idx) => (
        <Line
          key={idx}
          x1={t.x1}
          y1={t.y1}
          x2={t.x2}
          y2={t.y2}
          stroke={t.major ? '#0F172A' : '#CBD5E1'}
          strokeWidth={t.major ? 2.2 : 1.15}
          strokeLinecap="round"
        />
      ))}
    </>
  );
});

function toDialMinutes(total: number): number {
  if (total <= 0) return 0;
  const mod = total % 60;
  return mod === 0 ? 60 : mod;
}

/**
 * Interactive 60-Minute SVG Clock Dial + Quick Presets (Duration Target UI).
 * Scrubs 100% on the UI thread via Reanimated shared values + animated SVG props
 * so dragging triggers zero full-screen parent React re-renders.
 */
export const CreateHabitDurationDial: React.FC<DialProps> = React.memo(
  ({
    minutes,
    comparator,
    accentPrimary,
    accentSoft,
    accentTint,
    showComparatorDropdown,
    onSetDialMinutes,
    onSelectTotalMinutes,
    onChangeDelta,
    onCycleComparator,
  }) => {
    const initialDial = toDialMinutes(minutes);
    const dialMinSv = useSharedValue(initialDial);
    const lastMinSv = useSharedValue(initialDial);
    const isDraggingSv = useSharedValue(false);

    // Local display state updated only on snapped integer change during drag
    const [displayMins, setDisplayMins] = useState(minutes);

    // Keep dial & readout synced when parent updates minutes (e.g. presets / ±1 hr)
    useEffect(() => {
      setDisplayMins(minutes);
      if (!isDraggingSv.value) {
        const nextDial = toDialMinutes(minutes);
        lastMinSv.value = nextDial;
        dialMinSv.value = withSpring(nextDial, SPRING_CFG);
      }
    }, [minutes, dialMinSv, lastMinSv, isDraggingSv]);

    const handleLiveTick = useCallback((mins: number) => {
      void Haptics.selectionAsync();
      setDisplayMins(mins);
    }, []);

    const handleCommit = useCallback(
      (mins: number) => {
        setDisplayMins(mins);
        onSetDialMinutes(mins);
      },
      [onSetDialMinutes]
    );

    const dialGesture = usePanGesture({
      minDistance: 0,
      onBegin: (e) => {
        'worklet';
        isDraggingSv.value = true;
        const dx = e.x - CENTER;
        const dy = e.y - CENTER;
        let deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
        if (deg < 0) deg += 360;
        const mins = Math.max(1, Math.min(60, Math.round(deg / 6) || 60));
        dialMinSv.value = mins;
        if (mins !== lastMinSv.value) {
          lastMinSv.value = mins;
          scheduleOnRN(handleLiveTick, mins);
        }
      },
      onUpdate: (e) => {
        'worklet';
        const dx = e.x - CENTER;
        const dy = e.y - CENTER;
        let deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
        if (deg < 0) deg += 360;
        const mins = Math.max(1, Math.min(60, Math.round(deg / 6) || 60));
        dialMinSv.value = mins;
        if (mins !== lastMinSv.value) {
          lastMinSv.value = mins;
          scheduleOnRN(handleLiveTick, mins);
        }
      },
      onFinalize: () => {
        'worklet';
        isDraggingSv.value = false;
        scheduleOnRN(handleCommit, lastMinSv.value);
      },
    });

    const animatedArcProps = useAnimatedProps(() => ({
      strokeDashoffset: ARC_CIRC * (1 - dialMinSv.value / 60),
    }));

    const animatedStemProps = useAnimatedProps(() => {
      const rad = ((dialMinSv.value * 6 - 90) * Math.PI) / 180;
      return {
        x1: CENTER + Math.cos(rad) * STEM_START_R,
        y1: CENTER + Math.sin(rad) * STEM_START_R,
        x2: CENTER + Math.cos(rad) * KNOB_R,
        y2: CENTER + Math.sin(rad) * KNOB_R,
      };
    });

    const animatedKnobProps = useAnimatedProps(() => {
      const rad = ((dialMinSv.value * 6 - 90) * Math.PI) / 180;
      return {
        cx: CENTER + Math.cos(rad) * KNOB_R,
        cy: CENTER + Math.sin(rad) * KNOB_R,
      };
    });

    return (
      <View style={styles.wrap}>
        <GestureDetector gesture={dialGesture}>
          <View style={styles.dialCard}>
            <Svg width={DIAL_SIZE} height={DIAL_SIZE}>
              <StaticDialTicks />

              {/* Subtle grey circular track */}
              <Circle
                cx={CENTER}
                cy={CENTER}
                r={ARC_R}
                stroke="#F0F1F6"
                strokeWidth={ARC_STROKE}
                fill="none"
              />

              {/* Active pastel sweep arc (UI-thread animated) */}
              <AnimatedCircle
                cx={CENTER}
                cy={CENTER}
                r={ARC_R}
                stroke={accentSoft}
                strokeWidth={ARC_STROKE}
                strokeDasharray={ARC_CIRC}
                animatedProps={animatedArcProps}
                transform={`rotate(-90 ${CENTER} ${CENTER})`}
                fill="none"
              />

              {/* Radial stem & outer-edge knob (UI-thread animated) */}
              <AnimatedLine
                animatedProps={animatedStemProps}
                stroke={accentPrimary}
                strokeWidth={2.6}
                strokeLinecap="round"
              />
              <AnimatedCircle
                animatedProps={animatedKnobProps}
                r={7}
                fill={accentPrimary}
              />
            </Svg>

            {/* Mathematically centered cardinal minute markers */}
            <Text style={[styles.cardinal, styles.pos60]}>60</Text>
            <Text style={[styles.cardinal, styles.pos15]}>15</Text>
            <Text style={[styles.cardinal, styles.pos30]}>30</Text>
            <Text style={[styles.cardinal, styles.pos45]}>45</Text>

            {/* Center elevated hub */}
            <View style={styles.centerHub}>
              <Text style={styles.centerDurationText}>{formatMinutesCompact(displayMins)}</Text>
            </View>
          </View>
        </GestureDetector>

        {/* -1 hr | ≥ At least ▾ | +1 hr controls */}
        <View style={styles.controlsRow}>
          <Pressable
            disabled={displayMins <= 60}
            onPress={() => onChangeDelta(-60)}
            style={({ pressed }) => [
              styles.stepPill,
              displayMins <= 60 && styles.stepPillDisabled,
              pressed && displayMins > 60 && styles.pillPressed,
            ]}
          >
            <Text style={[styles.stepTxt, displayMins <= 60 && styles.stepTxtDisabled]}>-1 hr</Text>
          </Pressable>

          <Pressable
            onPress={onCycleComparator}
            style={({ pressed }) => [
              styles.comparatorPill,
              { backgroundColor: accentTint },
              pressed && styles.pillPressed,
            ]}
          >
            <Text style={[styles.comparatorTxt, { color: accentPrimary }]}>
              {COMPARATOR_LABELS[comparator]}
            </Text>
            {showComparatorDropdown && (
              <Ionicons name="chevron-down" size={14} color={accentPrimary} style={styles.cmpChev} />
            )}
          </Pressable>

          <Pressable
            onPress={() => onChangeDelta(60)}
            style={({ pressed }) => [styles.stepPill, pressed && styles.pillPressed]}
          >
            <Text style={styles.stepTxt}>+1 hr</Text>
          </Pressable>
        </View>

        {/* Quick Presets */}
        <View style={styles.presetsHeader}>
          <View style={styles.dotSquare}>
            <View style={styles.microDot} />
          </View>
          <Text style={styles.presetsEyebrow}>QUICK PRESETS</Text>
        </View>

        <View style={styles.presetsGrid}>
          {QUICK_DURATION_PRESETS.map((p) => {
            const active = displayMins === p.minutes;
            return (
              <Pressable
                key={p.label}
                onPress={() => {
                  void Haptics.selectionAsync();
                  onSelectTotalMinutes(p.minutes);
                }}
                style={({ pressed }) => [
                  styles.presetChip,
                  active && { backgroundColor: accentTint, borderColor: accentSoft },
                  pressed && styles.pillPressed,
                ]}
              >
                <Text
                  style={[
                    styles.presetTxt,
                    active && { color: accentPrimary, fontWeight: '700' },
                  ]}
                >
                  {p.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    paddingTop: 8,
  },
  dialCard: {
    width: DIAL_SIZE,
    height: DIAL_SIZE,
    borderRadius: DIAL_SIZE / 2,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#ECEFF5',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.055,
    shadowRadius: 16,
    elevation: 3,
  },
  cardinal: {
    position: 'absolute',
    width: 32,
    height: 20,
    lineHeight: 20,
    textAlign: 'center',
    fontSize: 13.5,
    fontWeight: '700',
    color: '#0F172A',
  },
  pos60: { left: CENTER - 16, top: CENTER - CARDINAL_R - 10 },
  pos15: { left: CENTER + CARDINAL_R - 16, top: CENTER - 10 },
  pos30: { left: CENTER - 16, top: CENTER + CARDINAL_R - 10 },
  pos45: { left: CENTER - CARDINAL_R - 16, top: CENTER - 10 },
  centerHub: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1E293B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  centerDurationText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
    fontVariant: ['tabular-nums'],
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 22,
    marginBottom: 24,
  },
  stepPill: {
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8EBF2',
  },
  stepPillDisabled: {
    backgroundColor: '#ECEDF3',
    borderColor: '#ECEDF3',
  },
  pillPressed: {
    opacity: 0.82,
    transform: [{ scale: 0.97 }],
  },
  stepTxt: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
  stepTxtDisabled: {
    color: '#94A3B8',
  },
  comparatorPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: 999,
  },
  comparatorTxt: {
    fontSize: 14,
    fontWeight: '700',
  },
  cmpChev: {
    marginLeft: 6,
    marginTop: 1,
  },
  presetsHeader: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  dotSquare: {
    width: 18,
    height: 18,
    borderRadius: 6,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  microDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#475569',
  },
  presetsEyebrow: {
    fontSize: 11.5,
    fontWeight: '700',
    letterSpacing: 0.7,
    color: '#475569',
  },
  presetsGrid: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  presetChip: {
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8EBF2',
  },
  presetTxt: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
});
