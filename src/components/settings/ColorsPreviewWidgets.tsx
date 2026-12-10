import React, { useEffect } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { Text } from '../common/ThemedText';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Rect, Circle } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import {
  ACCENT_PALETTES,
  AccentColorKey,
  ColorMode,
} from '../../features/settings/stores/settingsStore';
import { CardPatternBackdrop } from '../home/CardPatternBackdrop';

interface ColorModeCardProps {
  selectedMode: ColorMode;
  accentColor: AccentColorKey;
  onSelectMode: (mode: ColorMode) => void;
}

/** Single-SVG Mini Theme Wireframe (1 native view instead of 27 nested Views) */
const MiniThemeSvg: React.FC<{ variant: 'light' | 'dark' | 'system' }> = React.memo(({ variant }) => {
  const renderHalf = (dark: boolean) => {
    const bg = dark ? '#0B0F19' : '#F4F5FA';
    const card = dark ? '#151B28' : '#FFFFFF';
    const ink1 = dark ? '#2A364F' : '#CBD5E1';
    const ink2 = dark ? '#1F2937' : '#E5E7EB';
    return (
      <>
        <Rect x="0" y="0" width="90" height="120" rx="10" fill={bg} />
        <Circle cx="12" cy="12" r="4" fill={ink2} />
        <Rect x="20" y="9" width="26" height="5" rx="2.5" fill={ink2} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Rect key={i} x={8 + i * 13} y="22" width="9" height="12" rx="3" fill={ink2} />
        ))}
        {[42, 80].map((yPos) => (
          <React.Fragment key={yPos}>
            <Rect x="6" y={yPos} width="78" height="33" rx="6" fill={card} />
            <Rect x="11" y={yPos + 6} width="9" height="9" rx="2.5" fill={ink2} />
            <Rect x="24" y={yPos + 8} width="42" height="4" rx="2" fill={ink1} />
            <Circle cx="76" cy={yPos + 10} r="3.5" fill={ink2} />
            {[0, 1, 2, 3, 4, 5, 6].map((d) => (
              <Rect key={d} x={11 + d * 10} y={yPos + 21} width="6.5" height="6.5" rx="1.5" fill={ink2} />
            ))}
          </React.Fragment>
        ))}
      </>
    );
  };

  if (variant === 'system') {
    return (
      <View style={styles.splitRow}>
        <View style={styles.splitHalf}>
          <Svg width="200%" height="100%" viewBox="0 0 90 120" preserveAspectRatio="none">
            {renderHalf(false)}
          </Svg>
        </View>
        <View style={styles.splitHalf}>
          <Svg width="200%" height="100%" viewBox="45 0 45 120" preserveAspectRatio="none" style={{ marginLeft: '-100%' }}>
            {renderHalf(true)}
          </Svg>
        </View>
      </View>
    );
  }

  return (
    <Svg width="100%" height="100%" viewBox="0 0 90 120" preserveAspectRatio="none">
      {renderHalf(variant === 'dark')}
    </Svg>
  );
});

const AnimatedModeTile: React.FC<{
  isSelected: boolean;
  accentHex: string;
  onPress: () => void;
  children: React.ReactNode;
}> = React.memo(({ isSelected, accentHex, onPress, children }) => {
  const scale = useSharedValue(1);

  useEffect(() => {
    scale.value = withSpring(isSelected ? 1.015 : 1, { damping: 18, stiffness: 320 });
  }, [isSelected, scale]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Pressable
      style={styles.modeBoxOuter}
      onPressIn={() => {
        scale.value = withTiming(0.95, { duration: 60 });
      }}
      onPressOut={() => {
        scale.value = withSpring(isSelected ? 1.015 : 1, { damping: 18, stiffness: 320 });
      }}
      onPress={onPress}
    >
      <Animated.View
        style={[
          styles.modeBox,
          isSelected && { borderColor: accentHex, borderWidth: 1.8 },
          animStyle,
        ]}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
});

/**
 * Interactive Color Mode Selector Card (Light · Dark · System Split)
 */
export const ColorModeCard: React.FC<ColorModeCardProps> = React.memo(({
  selectedMode,
  accentColor,
  onSelectMode,
}) => {
  const accent = ACCENT_PALETTES[accentColor];

  return (
    <View style={styles.card}>
      <CardPatternBackdrop />

      <View style={styles.headerRow}>
        <View style={styles.iconPill}>
          <Ionicons name="moon-outline" size={19} color="#1E293B" />
        </View>
        <View>
          <Text style={styles.cardTitle}>Color Mode</Text>
          <Text style={styles.cardSubtitle}>Light, dark, or match your device</Text>
        </View>
      </View>

      <View style={styles.modesRow}>
        <AnimatedModeTile isSelected={selectedMode === 'light'} accentHex={accent.primary} onPress={() => onSelectMode('light')}>
          <MiniThemeSvg variant="light" />
        </AnimatedModeTile>
        <AnimatedModeTile isSelected={selectedMode === 'dark'} accentHex={accent.primary} onPress={() => onSelectMode('dark')}>
          <MiniThemeSvg variant="dark" />
        </AnimatedModeTile>
        <AnimatedModeTile isSelected={selectedMode === 'system'} accentHex={accent.primary} onPress={() => onSelectMode('system')}>
          <MiniThemeSvg variant="system" />
        </AnimatedModeTile>
      </View>
    </View>
  );
});

interface AccentColorCardProps {
  selectedAccent: AccentColorKey;
  onSelectAccent: (accent: AccentColorKey) => void;
}

const ACCENT_ORDER: AccentColorKey[] = ['purple', 'teal', 'coral', 'amber', 'pink', 'blue'];

const AnimatedAccentSwatch: React.FC<{
  item: (typeof ACCENT_PALETTES)[AccentColorKey];
  isActive: boolean;
  onPress: () => void;
}> = React.memo(({ item, isActive, onPress }) => {
  const swatchScale = useSharedValue(1);

  useEffect(() => {
    swatchScale.value = withSpring(isActive ? 1.06 : 1, { damping: 16, stiffness: 320 });
  }, [isActive, swatchScale]);

  const boxStyle = useAnimatedStyle(() => ({
    transform: [{ scale: swatchScale.value }],
  }));

  return (
    <Pressable
      style={styles.swatchCol}
      onPressIn={() => {
        swatchScale.value = withTiming(0.9, { duration: 55 });
      }}
      onPressOut={() => {
        swatchScale.value = withSpring(isActive ? 1.06 : 1, { damping: 16, stiffness: 320 });
      }}
      onPress={onPress}
    >
      <Animated.View
        style={[
          styles.swatchBox,
          { backgroundColor: item.primary },
          isActive && styles.swatchBoxActive,
          boxStyle,
        ]}
      >
        {isActive && <Ionicons name="checkmark" size={18} color="#FFFFFF" />}
      </Animated.View>
      <Text style={[styles.swatchLabel, isActive && styles.swatchLabelActive]}>
        {item.label}
      </Text>
    </Pressable>
  );
});

/**
 * Interactive 6-Swatch Accent Color Card with Fast Spring Selection
 */
export const AccentColorCard: React.FC<AccentColorCardProps> = React.memo(({
  selectedAccent,
  onSelectAccent,
}) => {
  return (
    <View style={styles.card}>
      <CardPatternBackdrop />

      <View style={styles.headerRow}>
        <View style={styles.iconPill}>
          <Ionicons name="color-palette-outline" size={19} color="#1E293B" />
        </View>
        <View>
          <Text style={styles.cardTitle}>Accent Color</Text>
          <Text style={styles.cardSubtitle}>Your app's signature color</Text>
        </View>
      </View>

      <View style={styles.swatchesRow}>
        {ACCENT_ORDER.map((key) => (
          <AnimatedAccentSwatch
            key={key}
            item={ACCENT_PALETTES[key]}
            isActive={selectedAccent === key}
            onPress={() => onSelectAccent(key)}
          />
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
  modesRow: { flexDirection: 'row', gap: 10 },
  modeBoxOuter: { flex: 1 },
  modeBox: {
    height: 126,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E6E9F2',
    overflow: 'hidden',
    padding: 2,
    backgroundColor: '#FFFFFF',
  },
  splitRow: { flex: 1, flexDirection: 'row', borderRadius: 10, overflow: 'hidden' },
  splitHalf: { flex: 1, overflow: 'hidden' },
  swatchesRow: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: 2 },
  swatchCol: { alignItems: 'center', gap: 7 },
  swatchBox: {
    width: 44,
    height: 44,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
  },
  swatchBoxActive: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.16,
    shadowRadius: 4,
    elevation: 2,
  },
  swatchLabel: { fontSize: 12, fontWeight: '500', color: '#475569' },
  swatchLabelActive: { fontWeight: '700', color: '#0F172A' },
});
