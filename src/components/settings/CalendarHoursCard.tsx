import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, StyleSheet, PanResponder } from 'react-native';
import { Text } from '../common/ThemedText';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Rect, Path, Circle, Line } from 'react-native-svg';
import { ACCENT_PALETTES, AccentColorKey } from '../../features/settings/stores/settingsStore';
import { formatCalendarHoursRange } from '../../features/settings/constants/preferenceOptions';
import { CardPatternBackdrop } from '../home/CardPatternBackdrop';

interface CalendarHoursCardProps {
  startHour: number;
  endHour: number;
  accentColor: AccentColorKey;
  onChangeRange: (startHour: number, endHour: number) => void;
}

const HOUR_MARKS = ['12 AM', '6 AM', '12 PM', '6 PM', '12 AM'];
const TICK_POINTS = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1];
const PREVIEW_W = 300;
const PREVIEW_H = 84;

function snapHalfHour(val: number): number {
  return Math.round(val * 2) / 2;
}

function getPeriodLabel(hour: number): string {
  if (hour <= 4) return 'Night';
  if (hour === 5) return 'Dawn';
  if (hour <= 7) return 'Sunrise';
  if (hour <= 11) return 'Morning';
  if (hour <= 15) return 'Afternoon';
  if (hour <= 18) return 'Evening';
  return 'Night';
}

function getCurveY(hour: number): number {
  const t = Math.max(0, Math.min(1, hour / 24));
  // Smooth arch peaking around midday (~12 PM) and dipping gently near 6 PM before twilight
  return PREVIEW_H * 0.54 - Math.sin(t * Math.PI * 2.1 - 0.55) * 18;
}

/** Builds the wavy curve ONLY along the selected [startHour .. endHour] window */
function buildSelectedCurvePath(startHour: number, endHour: number): string {
  const span = Math.max(0.5, endHour - startHour);
  const steps = Math.max(12, Math.round(span * 3));
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const hour = startHour + (span * i) / steps;
    const x = (hour / 24) * PREVIEW_W;
    const y = getCurveY(hour);
    pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

/**
 * Interactive Calendar Hours Card with Daylight Curve & 120 FPS Dual-Thumb Range Slider
 */
export const CalendarHoursCard: React.FC<CalendarHoursCardProps> = React.memo(({
  startHour,
  endHour,
  accentColor,
  onChangeRange,
}) => {
  const accent = ACCENT_PALETTES[accentColor];
  const clampedStart = Math.max(0, Math.min(23, startHour));
  const clampedEnd = Math.max(clampedStart + 1, Math.min(24, endHour));

  const [displayStart, setDisplayStart] = useState(clampedStart);
  const [displayEnd, setDisplayEnd] = useState(clampedEnd);

  const trackWidthSv = useSharedValue(280);
  const startSv = useSharedValue(clampedStart);
  const endSv = useSharedValue(clampedEnd);
  const activeThumbRef = useRef<'start' | 'end'>('start');
  const draftStartRef = useRef(clampedStart);
  const draftEndRef = useRef(clampedEnd);

  useEffect(() => {
    setDisplayStart(clampedStart);
    setDisplayEnd(clampedEnd);
    draftStartRef.current = clampedStart;
    draftEndRef.current = clampedEnd;
    startSv.value = withSpring(clampedStart, { damping: 22, stiffness: 320, mass: 0.7 });
    endSv.value = withSpring(clampedEnd, { damping: 22, stiffness: 320, mass: 0.7 });
  }, [clampedStart, clampedEnd, startSv, endSv]);

  const startThumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: (startSv.value / 24) * trackWidthSv.value }],
  }));

  const endThumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: (endSv.value / 24) * trackWidthSv.value }],
  }));

  const activeBarStyle = useAnimatedStyle(() => {
    const left = (startSv.value / 24) * trackWidthSv.value;
    const right = (endSv.value / 24) * trackWidthSv.value;
    return {
      left,
      width: Math.max(0, right - left),
    };
  });

  const handleTouch = (x: number, isGrant: boolean, isEnd: boolean) => {
    const w = Math.max(trackWidthSv.value, 1);
    const continuousHour = Math.max(0, Math.min(24, (x / w) * 24));

    if (isGrant) {
      const distStart = Math.abs(continuousHour - startSv.value);
      const distEnd = Math.abs(continuousHour - endSv.value);
      activeThumbRef.current = distStart <= distEnd ? 'start' : 'end';
    }

    if (activeThumbRef.current === 'start') {
      const maxContinuous = draftEndRef.current - 1;
      const clampedVal = Math.max(0, Math.min(maxContinuous, continuousHour));
      const snapped = snapHalfHour(clampedVal);

      if (isEnd) {
        startSv.value = withSpring(snapped, { damping: 22, stiffness: 340, mass: 0.7 });
        draftStartRef.current = snapped;
        setDisplayStart(snapped);
        onChangeRange(snapped, draftEndRef.current);
      } else {
        startSv.value = clampedVal;
        if (snapped !== draftStartRef.current) {
          draftStartRef.current = snapped;
          setDisplayStart(snapped);
        }
      }
    } else {
      const minContinuous = draftStartRef.current + 1;
      const clampedVal = Math.min(24, Math.max(minContinuous, continuousHour));
      const snapped = snapHalfHour(clampedVal);

      if (isEnd) {
        endSv.value = withSpring(snapped, { damping: 22, stiffness: 340, mass: 0.7 });
        draftEndRef.current = snapped;
        setDisplayEnd(snapped);
        onChangeRange(draftStartRef.current, snapped);
      } else {
        endSv.value = clampedVal;
        if (snapped !== draftEndRef.current) {
          draftEndRef.current = snapped;
          setDisplayEnd(snapped);
        }
      }
    }
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: (evt) => handleTouch(evt.nativeEvent.locationX, true, false),
        onPanResponderMove: (evt) => handleTouch(evt.nativeEvent.locationX, false, false),
        onPanResponderRelease: (evt) => handleTouch(evt.nativeEvent.locationX, false, true),
        onPanResponderTerminate: (evt) => handleTouch(evt.nativeEvent.locationX, false, true),
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [onChangeRange]
  );

  const sunX = (displayStart / 24) * PREVIEW_W;
  const sunY = getCurveY(displayStart);
  const startCoverW = (displayStart / 24) * PREVIEW_W;
  const endCoverX = (displayEnd / 24) * PREVIEW_W;
  const selectedCurvePath = useMemo(
    () => buildSelectedCurvePath(displayStart, displayEnd),
    [displayStart, displayEnd]
  );
  const durationHrs = Math.max(1, displayEnd - displayStart);

  return (
    <View style={styles.card}>
      <CardPatternBackdrop />

      <View style={styles.headerRow}>
        <View style={styles.iconPill}>
          <Ionicons name="time-outline" size={20} color="#1E293B" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.cardTitle}>Calendar hours</Text>
          <Text style={styles.cardSubtitle}>Visible hours in Day and Week views</Text>
        </View>
      </View>

      <View style={styles.summaryRow}>
        <Text style={styles.rangeLabel}>{formatCalendarHoursRange(displayStart, displayEnd)}</Text>
        <Text style={styles.durationLabel}>{durationHrs} hrs</Text>
      </View>

      {/* Sunrise / Twilight Horizon Banner: Unselected areas stay airy pastel; selected band highlights blue */}
      <View style={styles.horizonBox}>
        <View style={styles.horizonCanvas}>
          <LinearGradient
            colors={['#DCE0EE', '#E8E3ED', '#EEDCD9']}
            locations={[0, 0.5, 1]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <LinearGradient
            colors={['rgba(255,255,255,0)', 'rgba(244,210,196,0.45)']}
            start={{ x: 0.5, y: 0.35 }}
            end={{ x: 0.5, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <Svg width="100%" height={PREVIEW_H} viewBox={`0 0 ${PREVIEW_W} ${PREVIEW_H}`} preserveAspectRatio="none">
            {/* Soft Cool-Blue Highlight exclusively across visible [startHour .. endHour] window */}
            {endCoverX > startCoverW && (
              <Rect
                x={startCoverW}
                y="0"
                width={endCoverX - startCoverW}
                height={PREVIEW_H}
                fill={`${accent.primary}22`}
              />
            )}

            {/* Selected Window Curve from Start Sun to End Hour */}
            <Path
              d={selectedCurvePath}
              fill="none"
              stroke={accent.primary}
              strokeWidth={2}
              strokeLinecap="round"
            />

            {/* Radiant Orange Sun Indicator pinned along startHour */}
            <Circle cx={sunX} cy={sunY} r={12} fill="rgba(249, 115, 22, 0.22)" />
            <Circle cx={sunX} cy={sunY} r={6.5} fill="#EA580C" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              return (
                <Line
                  key={deg}
                  x1={sunX + Math.cos(rad) * 8.5}
                  y1={sunY + Math.sin(rad) * 8.5}
                  x2={sunX + Math.cos(rad) * 12}
                  y2={sunY + Math.sin(rad) * 12}
                  stroke="#EA580C"
                  strokeWidth={1.6}
                  strokeLinecap="round"
                />
              );
            })}
          </Svg>
        </View>

        <View style={styles.horizonFooter}>
          <Text style={styles.horizonFooterText}>Starts · {getPeriodLabel(displayStart)}</Text>
        </View>
      </View>

      {/* Dual-Thumb Range Slider */}
      <View
        style={styles.sliderZone}
        onLayout={(e) => {
          trackWidthSv.value = e.nativeEvent.layout.width;
        }}
        {...panResponder.panHandlers}
      >
        <View style={styles.trackBg} />
        <Animated.View style={[styles.trackActive, { backgroundColor: accent.primary }, activeBarStyle]} pointerEvents="none" />

        <View style={styles.ticksRow} pointerEvents="none">
          {TICK_POINTS.map((p, idx) => {
            const hourAtDot = p * 24;
            const isInsideRange = hourAtDot >= displayStart && hourAtDot <= displayEnd;
            return (
              <View
                key={idx}
                style={[
                  styles.tickDot,
                  isInsideRange && styles.tickDotActive,
                  (p === 0 || p === 1) && !isInsideRange && styles.capDot,
                ]}
              />
            );
          })}
        </View>

        <Animated.View
          style={[styles.thumb, { borderColor: accent.primary, borderWidth: 2 }, startThumbStyle]}
          pointerEvents="none"
        />
        <Animated.View
          style={[styles.thumb, styles.endThumb, endThumbStyle]}
          pointerEvents="none"
        />
      </View>

      <View style={styles.axisLabelsRow}>
        {HOUR_MARKS.map((mark, i) => (
          <Text key={i} style={styles.axisLabel}>
            {mark}
          </Text>
        ))}
      </View>
    </View>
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
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  rangeLabel: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0F172A',
    letterSpacing: -0.2,
  },
  durationLabel: {
    fontSize: 13.5,
    fontWeight: '500',
    color: '#64748B',
  },
  horizonBox: {
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#EDEEF3',
    marginBottom: 16,
  },
  horizonCanvas: {
    height: PREVIEW_H,
    position: 'relative',
  },
  horizonFooter: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    backgroundColor: '#EDEEF3',
  },
  horizonFooterText: {
    fontSize: 12.5,
    fontWeight: '500',
    color: '#475569',
  },
  sliderZone: {
    height: 30,
    justifyContent: 'center',
    marginHorizontal: 10,
    position: 'relative',
  },
  trackBg: {
    height: 3.5,
    backgroundColor: '#E2E8F0',
    borderRadius: 2,
  },
  trackActive: {
    position: 'absolute',
    height: 3.5,
    borderRadius: 2,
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
    backgroundColor: '#64748B',
  },
  tickDotActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
  },
  capDot: {
    backgroundColor: '#334155',
  },
  thumb: {
    position: 'absolute',
    left: 0,
    width: 22,
    height: 22,
    borderRadius: 11,
    marginLeft: -11,
    backgroundColor: '#FFFFFF',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.14,
    shadowRadius: 3,
    elevation: 2,
  },
  endThumb: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  axisLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  axisLabel: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '400',
  },
});
