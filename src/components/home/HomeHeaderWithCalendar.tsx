import React, { useMemo, useEffect, useCallback, useContext } from 'react';
import { View, StyleSheet, TouchableOpacity, Pressable, useWindowDimensions } from 'react-native';
import { Text } from '../common/ThemedText';
import Animated, {
  SharedValue,
  useAnimatedStyle,
  useAnimatedProps,
  interpolate,
  Extrapolation,
  useSharedValue,
  withSequence,
  withTiming,
  withSpring,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Rect, Path, Defs, Pattern, Line, Circle } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HabitLayoutMode } from '../../types/habit';
import { format, startOfWeek, addDays } from 'date-fns';
import { ACCENT_PALETTES, useSettingsStore } from '../../features/settings/stores/settingsStore';
import { WEEK_STARTS_ON_MAP } from '../../features/settings/constants/preferenceOptions';
import { resolveFontStyle } from '../../theme/typography';
import { AppFontContext } from '../common/ThemedText';

const AnimatedPath = Animated.createAnimatedComponent(Path);

/** Total scroll distance (dp) over which the header morphs from expanded to compact bar */
const MAX_SCROLL = 136;

interface HomeHeaderWithCalendarProps {
  currentLayout: HabitLayoutMode;
  onSelectLayout: (mode: HabitLayoutMode) => void;
  selectedDate: string; // YYYY-MM-DD
  onSelectDate: (dateStr: string) => void;
  scrollY?: SharedValue<number>;
  onPressProfile?: () => void;
  onOpenCalendar?: () => void;
  /** Optional completion ratio (0..1) for days to render subtle progress ring */
  todayProgress?: number;
}

/**
 * Worklet-compatible SVG Path builder for the morphing header contour.
 * Smoothly supports both concave upward arches (centerY < wingY) and convex downward chins (centerY > wingY).
 */
function buildWavePath(
  fullW: number,
  cx: number,
  cornerR: number,
  halfFlat: number,
  rampW: number,
  wingY: number,
  centerY: number,
  closed: boolean
): string {
  'worklet';
  const leftJoin = cx - halfFlat - rampW;
  const rightJoin = cx + halfFlat + rampW;
  const curve = `
    M 0 ${wingY - cornerR}
    Q 0 ${wingY}, ${cornerR} ${wingY}
    L ${leftJoin} ${wingY}
    C ${cx - halfFlat - 20} ${wingY}, ${cx - halfFlat - 18} ${centerY}, ${cx - halfFlat} ${centerY}
    L ${cx + halfFlat} ${centerY}
    C ${cx + halfFlat + 18} ${centerY}, ${cx + halfFlat + 20} ${wingY}, ${rightJoin} ${wingY}
    L ${fullW - cornerR} ${wingY}
    Q ${fullW} ${wingY}, ${fullW} ${wingY - cornerR}
  `;
  if (!closed) return curve;
  return `M 0 0 L 0 ${wingY - cornerR} ${curve.replace(`M 0 ${wingY - cornerR}`, '')} L ${fullW} 0 Z`;
}

/**
 * Signature Routinr Top Header — Continuous Morphing Shape & Pod Relocation
 *
 * Scroll Behavior (0 -> 136dp, 100% UI-thread Reanimated):
 *   1. "Sakil obm" and the 7-day ribbon pills fade out transparently over the continuous lavender grid
 *      (zero white background leaks behind dates).
 *   2. The 3-button layout switcher (wrapped in a #F5F6FA pill) glides smoothly upward into the center
 *      of the top header bar between Avatar and Calendar.
 *   3. The lavender header bottom curve morphs dynamically from an upward arch above the pod (expanded)
 *      into a sleek convex chin cradling the pod from underneath (collapsed), shadowed by the #F5F6FA outer rim.
 */
export const HomeHeaderWithCalendar: React.FC<HomeHeaderWithCalendarProps> = React.memo(({
  currentLayout,
  onSelectLayout,
  selectedDate,
  onSelectDate,
  scrollY,
  onPressProfile,
  onOpenCalendar,
  todayProgress = 0.65,
}) => {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const fullName = useSettingsStore((s) => s.fullName);
  const accent = ACCENT_PALETTES[useSettingsStore((s) => s.accentColor)];
  const appFont = useContext(AppFontContext);
  const firstDayOfWeek = useSettingsStore((s) => s.firstDayOfWeek);
  const headerCollapse = useSettingsStore((s) => s.headerCollapse);
  const FULL_W = Math.ceil(width) + 2;
  const cx = width / 2;

  const fallbackScrollY = useSharedValue(0);
  const effectiveScrollY = scrollY ?? fallbackScrollY;

  // 100% UI-thread active tab progress (zero React state re-render on tap)
  const getTabIdx = (mode: HabitLayoutMode) => (mode === 'list' ? 0 : mode === 'dual' ? 1 : 2);
  const targetTabIdx = useSharedValue(getTabIdx(currentLayout));
  const activeTabProgress = useSharedValue(getTabIdx(currentLayout));
  const podPulseScale = useSharedValue(1);

  useEffect(() => {
    const idx = getTabIdx(currentLayout);
    if (targetTabIdx.value !== idx) {
      targetTabIdx.value = idx;
      activeTabProgress.value = withSpring(idx, {
        damping: 22,
        stiffness: 360,
        mass: 0.65,
      });
    }
  }, [currentLayout, targetTabIdx, activeTabProgress]);

  const handlePressFilter = useCallback(
    (mode: HabitLayoutMode) => {
      const idx = getTabIdx(mode);
      if (targetTabIdx.value === idx) return;
      targetTabIdx.value = idx;
      activeTabProgress.value = withSpring(idx, {
        damping: 22,
        stiffness: 360,
        mass: 0.65,
      });
      podPulseScale.value = withSequence(
        withTiming(0.96, { duration: 45 }),
        withSpring(1, { damping: 18, stiffness: 320 })
      );
      onSelectLayout(mode);
    },
    [targetTabIdx, activeTabProgress, podPulseScale, onSelectLayout]
  );

  const weekDays = useMemo(() => {
    const currentDate = new Date(selectedDate);
    const weekStartsOn = WEEK_STARTS_ON_MAP[firstDayOfWeek] ?? 1;
    const weekStart = startOfWeek(currentDate, { weekStartsOn });
    return [0, 1, 2, 3, 4, 5, 6].map((i) => {
      const day = addDays(weekStart, i);
      const dayStr = format(day, 'yyyy-MM-dd');
      const isSelected = dayStr === selectedDate;
      return {
        index: i,
        name: format(day, 'EEE'),
        number: format(day, 'd'),
        dateStr: dayStr,
        isSelected,
      };
    });
  }, [selectedDate, firstDayOfWeek]);

  // ── Reference Vertical Anchor Coordinates (dp) ──
  const padTop = Math.max(insets.top, 24) + 6;
  const avTop = padTop + 4;

  // Unscrolled (t = 0) -> Collapsed (t = 1) landmarks honoring Preferences -> Header collapse
  const wingLavStart = avTop + 179;
  const wingLavEnd = headerCollapse === 'liquid' ? avTop + 62 : headerCollapse === 'notch' ? avTop + 66 : avTop + 54;

  const centerLavStart = avTop + 157;
  const centerLavP1 = avTop + 92;  // t = 0.54: touches top of pod pill
  const centerLavP2 = avTop + 115; // t = 0.68: sweeps beneath pod pill
  const centerLavP3 = avTop + 106; // t = 0.78: hugs beneath pod pill
  const centerLavEnd = headerCollapse === 'liquid' ? avTop + 62 : headerCollapse === 'notch' ? avTop + 50 : avTop + 79;

  const wingCradleStart = avTop + 190;
  const wingCradleEnd = wingLavEnd + 4;

  const centerCradleStart = avTop + 212;
  const centerCradleEnd = centerLavEnd + 3;

  const podStartTop = avTop + 164;
  const podEndTop = headerCollapse === 'liquid' ? avTop + 18 : headerCollapse === 'notch' ? avTop + 36 : avTop + 31;

  const svgHeight = centerCradleStart + 16;

  // Curve parameters
  const cornerR = 20;
  const archHalfFlat = 74;
  const archRampW = 42;

  // ── UI-Thread Animated SVG Path Props ──
  const lavenderAnimatedProps = useAnimatedProps(() => {
    const t = Math.max(0, Math.min(1, effectiveScrollY.value / MAX_SCROLL));
    const wingY = interpolate(t, [0, 0.94, 1], [wingLavStart, wingLavEnd, wingLavEnd], Extrapolation.CLAMP);
    const centerY = interpolate(
      t,
      [0, 0.54, 0.68, 0.78, 1],
      [centerLavStart, centerLavP1, centerLavP2, centerLavP3, centerLavEnd],
      Extrapolation.CLAMP
    );
    return {
      d: buildWavePath(FULL_W, cx, cornerR, archHalfFlat, archRampW, wingY, centerY, true),
    };
  });

  const cradleFillAnimatedProps = useAnimatedProps(() => {
    const t = Math.max(0, Math.min(1, effectiveScrollY.value / MAX_SCROLL));
    const wingY = interpolate(t, [0, 0.96, 1], [wingCradleStart, wingCradleEnd, wingCradleEnd], Extrapolation.CLAMP);
    const centerY = interpolate(t, [0, 1], [centerCradleStart, centerCradleEnd], Extrapolation.CLAMP);
    return {
      d: buildWavePath(FULL_W, cx, cornerR, archHalfFlat, archRampW, wingY, centerY, true),
    };
  });

  const cradleContourAnimatedProps = useAnimatedProps(() => {
    const t = Math.max(0, Math.min(1, effectiveScrollY.value / MAX_SCROLL));
    const wingY = interpolate(t, [0, 0.96, 1], [wingCradleStart, wingCradleEnd, wingCradleEnd], Extrapolation.CLAMP);
    const centerY = interpolate(t, [0, 1], [centerCradleStart, centerCradleEnd], Extrapolation.CLAMP);
    return {
      d: buildWavePath(FULL_W, cx, cornerR, archHalfFlat, archRampW, wingY, centerY, false),
    };
  });

  // ── UI-Thread Animated Styles for Foreground Elements ──
  const nameAnimatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(effectiveScrollY.value, [0, 40], [1, 0], Extrapolation.CLAMP),
  }));

  const ribbonAnimatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(effectiveScrollY.value, [0, 48], [1, 0], Extrapolation.CLAMP),
    transform: [
      {
        translateY: interpolate(effectiveScrollY.value, [0, 68], [0, -26], Extrapolation.CLAMP),
      },
    ],
  }));

  const podAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(
          effectiveScrollY.value,
          [0, MAX_SCROLL],
          [0, podEndTop - podStartTop],
          Extrapolation.CLAMP
        ),
      },
      { scale: podPulseScale.value },
    ],
  }));

  const podThumbStyle = useAnimatedStyle(() => {
    const p = activeTabProgress.value;
    return {
      transform: [{ translateX: p * 59 }],
      borderTopLeftRadius: interpolate(p, [0, 1, 2], [18, 8, 8], Extrapolation.CLAMP),
      borderBottomLeftRadius: interpolate(p, [0, 1, 2], [18, 8, 8], Extrapolation.CLAMP),
      borderTopRightRadius: interpolate(p, [0, 1, 2], [8, 8, 18], Extrapolation.CLAMP),
      borderBottomRightRadius: interpolate(p, [0, 1, 2], [8, 8, 18], Extrapolation.CLAMP),
    };
  });

  // UI-thread active/inactive icon crossfade styles (zero React re-render needed)
  const activeIcon0Style = useAnimatedStyle(() => ({
    opacity: interpolate(Math.abs(activeTabProgress.value - 0), [0, 0.55], [1, 0], Extrapolation.CLAMP),
  }));
  const inactiveIcon0Style = useAnimatedStyle(() => ({
    opacity: interpolate(Math.abs(activeTabProgress.value - 0), [0, 0.55], [0, 1], Extrapolation.CLAMP),
  }));
  const activeIcon1Style = useAnimatedStyle(() => ({
    opacity: interpolate(Math.abs(activeTabProgress.value - 1), [0, 0.55], [1, 0], Extrapolation.CLAMP),
  }));
  const inactiveIcon1Style = useAnimatedStyle(() => ({
    opacity: interpolate(Math.abs(activeTabProgress.value - 1), [0, 0.55], [0, 1], Extrapolation.CLAMP),
  }));
  const activeIcon2Style = useAnimatedStyle(() => ({
    opacity: interpolate(Math.abs(activeTabProgress.value - 2), [0, 0.55], [1, 0], Extrapolation.CLAMP),
  }));
  const inactiveIcon2Style = useAnimatedStyle(() => ({
    opacity: interpolate(Math.abs(activeTabProgress.value - 2), [0, 0.55], [0, 1], Extrapolation.CLAMP),
  }));

  const initialLavenderD = buildWavePath(FULL_W, cx, cornerR, archHalfFlat, archRampW, wingLavStart, centerLavStart, true);
  const initialCradleFillD = buildWavePath(FULL_W, cx, cornerR, archHalfFlat, archRampW, wingCradleStart, centerCradleStart, true);
  const initialCradleStrokeD = buildWavePath(FULL_W, cx, cornerR, archHalfFlat, archRampW, wingCradleStart, centerCradleStart, false);

  return (
    <View style={[styles.outerWrapper, { height: svgHeight }]} pointerEvents="box-none">
      {/* ── 1. Unified Morphing Header Backdrop (Cradle + Lavender Grid Body) ── */}
      <Svg
        width={FULL_W}
        height={svgHeight}
        style={styles.backdropSvg}
        pointerEvents="none"
      >
        <Defs>
          <Pattern id="headerGrid" width="22" height="22" patternUnits="userSpaceOnUse">
            <Line x1="22" y1="0" x2="22" y2="22" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
            <Line x1="0" y1="22" x2="22" y2="22" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
          </Pattern>
        </Defs>

        {/* Bottom Layer: #F5F6FA Outer Cradle Rim */}
        <AnimatedPath d={initialCradleFillD} animatedProps={cradleFillAnimatedProps} fill="#F5F6FA" />

        {/* Top Layer: Continuous Lavender Header + Grid Pattern */}
        <AnimatedPath d={initialLavenderD} animatedProps={lavenderAnimatedProps} fill={accent.primary} />
        <AnimatedPath d={initialLavenderD} animatedProps={lavenderAnimatedProps} fill="url(#headerGrid)" />

        {/* Crisp #E4E7F2 Outer Contour Line */}
        <AnimatedPath
          d={initialCradleStrokeD}
          animatedProps={cradleContourAnimatedProps}
          fill="none"
          stroke="#E4E7F2"
          strokeWidth={1.2}
          strokeLinecap="round"
        />
      </Svg>

      {/* ── 2. Top Bar Foreground (Avatar · Fading Name · Calendar Button) ── */}
      <View style={[styles.topBarRow, { top: avTop }]} pointerEvents="box-none">
        <TouchableOpacity style={styles.profileRow} onPress={onPressProfile} activeOpacity={0.8}>
          <View style={styles.avatarOuterRing}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={18} color="#FFFFFF" />
            </View>
          </View>
          <Animated.Text style={[resolveFontStyle(appFont, styles.profileName), nameAnimatedStyle]} numberOfLines={1}>
            {fullName}
          </Animated.Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.calendarButton} onPress={onOpenCalendar} activeOpacity={0.8}>
          <Ionicons name="calendar-outline" size={19} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* ── 3. Fading 7-Day Weekly Ribbon (Transparent BG — zero white flash) ── */}
      <Animated.View
        style={[styles.ribbonContainer, { top: avTop + 64 }, ribbonAnimatedStyle]}
        pointerEvents="box-none"
      >
        <View style={styles.ribbonRow}>
          {weekDays.map((day) => {
            const showProgressRing = day.index === 0 && !day.isSelected;
            const ringR = 14.5;
            const circ = 2 * Math.PI * ringR;
            const dashOffset = circ * (1 - todayProgress);

            return (
              <TouchableOpacity
                key={day.dateStr}
                style={[styles.dayPill, day.isSelected && styles.dayPillSelected]}
                onPress={() => onSelectDate(day.dateStr)}
                activeOpacity={0.7}
              >
                <Text style={[styles.dayName, day.isSelected && styles.dayNameSelected]}>
                  {day.name}
                </Text>
                <View style={[styles.dateCircle, day.isSelected && styles.dateCircleSelected]}>
                  {showProgressRing && (
                    <Svg width={32} height={32} viewBox="0 0 32 32" style={styles.progressRingSvg}>
                      <Circle cx={16} cy={16} r={ringR} stroke="rgba(255,255,255,0.2)" strokeWidth={2} fill="none" />
                      <Circle
                        cx={16}
                        cy={16}
                        r={ringR}
                        stroke="#FFFFFF"
                        strokeWidth={2}
                        strokeDasharray={`${circ}`}
                        strokeDashoffset={dashOffset}
                        strokeLinecap="round"
                        fill="none"
                        rotation="-90"
                        origin="16, 16"
                      />
                    </Svg>
                  )}
                  <Text style={[styles.dateNum, day.isSelected && styles.dateNumSelected]}>
                    {day.number}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </Animated.View>

      {/* ── 4. Floating Segmented 3-Button Switcher (Glides up into Top Bar Chin) ── */}
      <Animated.View
        style={[styles.podPositioner, { top: podStartTop }, podAnimatedStyle]}
        pointerEvents="box-none"
      >
        <View style={styles.podPillWrapper}>
          <View style={styles.podButtonsRow}>
            {/* Static inactive soft lavender tracks */}
            <View style={[styles.podTrackSlot, styles.trackSlotLeft]} pointerEvents="none" />
            <View style={[styles.podTrackSlot, styles.trackSlotMiddle]} pointerEvents="none" />
            <View style={[styles.podTrackSlot, styles.trackSlotRight]} pointerEvents="none" />

            {/* GPU-animated sliding active pill thumb */}
            <Animated.View style={[styles.podSlidingThumb, podThumbStyle]} pointerEvents="none" />

            {/* Button 1: Compact List */}
            <Pressable
              style={[styles.segmentBtn, styles.segmentBtnLeft]}
              onPressIn={() => handlePressFilter('list')}
            >
              <Animated.View style={[styles.iconLayer, inactiveIcon0Style]}>
                <Svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                  <Rect x="2.2" y="4.2" width="15.6" height="4.4" rx="2.2" stroke="#4E5CE6" strokeWidth="1.75" />
                  <Rect x="2.2" y="11.4" width="15.6" height="4.4" rx="2.2" stroke="#4E5CE6" strokeWidth="1.75" />
                </Svg>
              </Animated.View>
              <Animated.View style={[styles.iconLayer, activeIcon0Style]}>
                <Svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                  <Rect x="2.2" y="4.2" width="15.6" height="4.4" rx="2.2" stroke="#FFFFFF" strokeWidth="1.75" />
                  <Rect x="2.2" y="11.4" width="15.6" height="4.4" rx="2.2" stroke="#FFFFFF" strokeWidth="1.75" />
                </Svg>
              </Animated.View>
            </Pressable>

            {/* Button 2: Dual Weekly Card */}
            <Pressable
              style={[styles.segmentBtn, styles.segmentBtnMiddle]}
              onPressIn={() => handlePressFilter('dual')}
            >
              <Animated.View style={[styles.iconLayer, inactiveIcon1Style]}>
                <Svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                  <Rect x="2.5" y="3.5" width="15" height="4.4" rx="2.1" stroke="#4E5CE6" strokeWidth="1.75" />
                  <Rect x="2.5" y="10.5" width="6.4" height="6.4" rx="2.1" stroke="#4E5CE6" strokeWidth="1.75" />
                  <Rect x="11.1" y="10.5" width="6.4" height="6.4" rx="2.1" stroke="#4E5CE6" strokeWidth="1.75" />
                </Svg>
              </Animated.View>
              <Animated.View style={[styles.iconLayer, activeIcon1Style]}>
                <Svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                  <Rect x="2.5" y="3.5" width="15" height="4.4" rx="2.1" stroke="#FFFFFF" strokeWidth="1.75" />
                  <Rect x="2.5" y="10.5" width="6.4" height="6.4" rx="2.1" stroke="#FFFFFF" strokeWidth="1.75" />
                  <Rect x="11.1" y="10.5" width="6.4" height="6.4" rx="2.1" stroke="#FFFFFF" strokeWidth="1.75" />
                </Svg>
              </Animated.View>
            </Pressable>

            {/* Button 3: Heatmap Grid View */}
            <Pressable
              style={[styles.segmentBtn, styles.segmentBtnRight]}
              onPressIn={() => handlePressFilter('grid')}
            >
              <Animated.View style={[styles.iconLayer, inactiveIcon2Style]}>
                <Svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                  <Rect x="2.6" y="2.6" width="6.2" height="6.2" rx="1.8" stroke="#4E5CE6" strokeWidth="1.75" />
                  <Rect x="11.2" y="2.6" width="6.2" height="6.2" rx="1.8" stroke="#4E5CE6" strokeWidth="1.75" />
                  <Rect x="2.6" y="11.2" width="6.2" height="6.2" rx="1.8" stroke="#4E5CE6" strokeWidth="1.75" />
                  <Rect x="11.2" y="11.2" width="6.2" height="6.2" rx="1.8" stroke="#4E5CE6" strokeWidth="1.75" />
                </Svg>
              </Animated.View>
              <Animated.View style={[styles.iconLayer, activeIcon2Style]}>
                <Svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                  <Rect x="2.6" y="2.6" width="6.2" height="6.2" rx="1.8" stroke="#FFFFFF" strokeWidth="1.75" />
                  <Rect x="11.2" y="2.6" width="6.2" height="6.2" rx="1.8" stroke="#FFFFFF" strokeWidth="1.75" />
                  <Rect x="2.6" y="11.2" width="6.2" height="6.2" rx="1.8" stroke="#FFFFFF" strokeWidth="1.75" />
                  <Rect x="11.2" y="11.2" width="6.2" height="6.2" rx="1.8" stroke="#FFFFFF" strokeWidth="1.75" />
                </Svg>
              </Animated.View>
            </Pressable>
          </View>
        </View>
      </Animated.View>
    </View>
  );
});

const styles = StyleSheet.create({
  outerWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
  },
  backdropSvg: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  topBarRow: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 20,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatarOuterRing: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.8,
    borderColor: 'rgba(255, 255, 255, 0.5)',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#5A62E8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.2,
  },
  calendarButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  ribbonContainer: {
    position: 'absolute',
    left: 14,
    right: 14,
    zIndex: 15,
  },
  ribbonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dayPill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 16,
    marginHorizontal: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  dayPillSelected: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  dayName: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.88)',
    marginBottom: 5,
  },
  dayNameSelected: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  dateCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dateCircleSelected: {
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.45)',
  },
  progressRingSvg: {
    position: 'absolute',
  },
  dateNum: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  dateNumSelected: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  podPositioner: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 25,
  },
  podPillWrapper: {
    backgroundColor: '#F5F6FA',
    padding: 3.5,
    borderRadius: 23,
  },
  podButtonsRow: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    width: 172,
    height: 36,
    gap: 5,
  },
  podTrackSlot: {
    position: 'absolute',
    top: 0,
    width: 54,
    height: 36,
    backgroundColor: '#D5DCFA',
  },
  podSlidingThumb: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 54,
    height: 36,
    backgroundColor: '#757EFB',
    zIndex: 1,
  },
  trackSlotLeft: {
    left: 0,
    borderTopLeftRadius: 18,
    borderBottomLeftRadius: 18,
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
  },
  trackSlotMiddle: {
    left: 59,
    borderRadius: 8,
  },
  trackSlotRight: {
    left: 118,
    borderTopLeftRadius: 8,
    borderBottomLeftRadius: 8,
    borderTopRightRadius: 18,
    borderBottomRightRadius: 18,
  },
  segmentBtn: {
    flex: 1,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 5,
  },
  iconLayer: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  segmentBtnLeft: {
    borderTopLeftRadius: 18,
    borderBottomLeftRadius: 18,
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
  },
  segmentBtnMiddle: {
    borderRadius: 8,
  },
  segmentBtnRight: {
    borderTopLeftRadius: 8,
    borderBottomLeftRadius: 8,
    borderTopRightRadius: 18,
    borderBottomRightRadius: 18,
  },
});
