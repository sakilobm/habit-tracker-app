import React, { useMemo, useRef, useCallback } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';
import { usePanGesture, GestureDetector } from 'react-native-gesture-handler';
import { scheduleOnRN } from 'react-native-worklets';
import * as Haptics from 'expo-haptics';
import { Text } from '../common/ThemedText';
import {
  formatMinutesCompact,
  GoalComparator,
  QUICK_DURATION_PRESETS,
} from '../../features/habits/constants/habitCreationData';

const DIAL_SIZE = 228;
const CENTER = DIAL_SIZE / 2;
const ARC_R = 52;
const ARC_CIRC = 2 * Math.PI * ARC_R;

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

/**
 * Interactive 60-Minute SVG Clock Dial + Quick Presets (Duration Target UI).
 * Uses precomputed static ticks and strokeDashoffset arc sweep for 60/120 FPS scrubbing.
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
    const lastMinuteRef = useRef<number>(-1);

    const staticTicks = useMemo(() => {
      const items: { x1: number; y1: number; x2: number; y2: number; major: boolean }[] = [];
      for (let i = 0; i < 60; i++) {
        const angle = ((i * 6 - 90) * Math.PI) / 180;
        const major = i % 5 === 0;
        const outerR = 104;
        const innerR = major ? 93 : 98;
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

    const dialMins = useMemo(() => {
      if (minutes <= 0) return 0;
      const mod = minutes % 60;
      return mod === 0 ? 60 : mod;
    }, [minutes]);

    const ratio = dialMins / 60;
    const dashOffset = ARC_CIRC * (1 - ratio);
    const knobAngle = ((dialMins * 6 - 90) * Math.PI) / 180;
    const knobX = CENTER + Math.cos(knobAngle) * 53;
    const knobY = CENTER + Math.sin(knobAngle) * 53;
    const stemStartX = CENTER + Math.cos(knobAngle) * 34;
    const stemStartY = CENTER + Math.sin(knobAngle) * 34;

    const handleAngleTouch = useCallback(
      (x: number, y: number) => {
        const dx = x - CENTER;
        const dy = y - CENTER;
        let deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
        if (deg < 0) deg += 360;
        const mins = Math.max(1, Math.min(60, Math.round(deg / 6) || 60));
        if (mins !== lastMinuteRef.current) {
          lastMinuteRef.current = mins;
          void Haptics.selectionAsync();
          onSetDialMinutes(mins);
        }
      },
      [onSetDialMinutes]
    );

    const dialGesture = usePanGesture({
      minDistance: 0,
      onBegin: (e) => {
        'worklet';
        scheduleOnRN(handleAngleTouch, e.x, e.y);
      },
      onUpdate: (e) => {
        'worklet';
        scheduleOnRN(handleAngleTouch, e.x, e.y);
      },
    });

    return (
      <View style={styles.wrap}>
        <GestureDetector gesture={dialGesture}>
          <View style={styles.dialCard}>
            <Svg width={DIAL_SIZE} height={DIAL_SIZE}>
              {staticTicks.map((t, idx) => (
                <Line
                  key={idx}
                  x1={t.x1}
                  y1={t.y1}
                  x2={t.x2}
                  y2={t.y2}
                  stroke={t.major ? '#0F172A' : '#94A3B8'}
                  strokeWidth={t.major ? 2.1 : 1.1}
                  strokeLinecap="round"
                />
              ))}

              {/* Subtle grey circular track */}
              <Circle
                cx={CENTER}
                cy={CENTER}
                r={ARC_R}
                stroke="#F1F5F9"
                strokeWidth={28}
                fill="none"
              />

              {/* Active pastel sweep arc */}
              <Circle
                cx={CENTER}
                cy={CENTER}
                r={ARC_R}
                stroke={accentSoft}
                strokeWidth={28}
                strokeDasharray={ARC_CIRC}
                strokeDashoffset={dashOffset}
                transform={`rotate(-90 ${CENTER} ${CENTER})`}
                fill="none"
              />

              {/* Stem & Knob */}
              <Line
                x1={stemStartX}
                y1={stemStartY}
                x2={knobX}
                y2={knobY}
                stroke={accentPrimary}
                strokeWidth={2.5}
                strokeLinecap="round"
              />
              <Circle cx={knobX} cy={knobY} r={5.5} fill={accentPrimary} />
            </Svg>

            {/* Cardinal minute markers */}
            <Text style={[styles.cardinal, styles.pos60]}>60</Text>
            <Text style={[styles.cardinal, styles.pos15]}>15</Text>
            <Text style={[styles.cardinal, styles.pos30]}>30</Text>
            <Text style={[styles.cardinal, styles.pos45]}>45</Text>

            {/* Center elevated pill */}
            <View style={styles.centerHub}>
              <Text style={styles.centerDurationText}>{formatMinutesCompact(minutes)}</Text>
            </View>
          </View>
        </GestureDetector>

        {/* -1 hr | >= At least | +1 hr controls */}
        <View style={styles.controlsRow}>
          <Pressable
            disabled={minutes <= 60}
            onPress={() => onChangeDelta(-60)}
            style={[styles.stepPill, minutes <= 60 && styles.stepPillDisabled]}
          >
            <Text style={[styles.stepTxt, minutes <= 60 && styles.stepTxtDisabled]}>-1 hr</Text>
          </Pressable>

          <Pressable
            onPress={onCycleComparator}
            style={[styles.comparatorPill, { backgroundColor: accentTint }]}
          >
            <Text style={[styles.comparatorTxt, { color: accentPrimary }]}>
              {COMPARATOR_LABELS[comparator]}{showComparatorDropdown ? '  ▾' : ''}
            </Text>
          </Pressable>

          <Pressable onPress={() => onChangeDelta(60)} style={styles.stepPill}>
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
            const active = minutes === p.minutes;
            return (
              <Pressable
                key={p.label}
                onPress={() => {
                  void Haptics.selectionAsync();
                  onSelectTotalMinutes(p.minutes);
                }}
                style={[
                  styles.presetChip,
                  active && { backgroundColor: accentTint, borderColor: accentSoft },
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
    borderColor: '#E5E8F0',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 14,
    elevation: 2,
  },
  cardinal: {
    position: 'absolute',
    fontSize: 13.5,
    fontWeight: '700',
    color: '#0F172A',
  },
  pos60: { top: 24, alignSelf: 'center' },
  pos15: { right: 24, alignSelf: 'center' },
  pos30: { bottom: 24, alignSelf: 'center' },
  pos45: { left: 24, alignSelf: 'center' },
  centerHub: {
    position: 'absolute',
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1E293B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
  },
  centerDurationText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 20,
    marginBottom: 22,
  },
  stepPill: {
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  stepPillDisabled: {
    backgroundColor: '#F1F5F9',
    borderColor: '#F1F5F9',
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
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: 999,
  },
  comparatorTxt: {
    fontSize: 14,
    fontWeight: '700',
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
    borderColor: '#E5E7EB',
  },
  presetTxt: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
});
