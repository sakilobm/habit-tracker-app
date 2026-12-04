import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import {
  ACCENT_PALETTES,
  useSettingsStore,
} from '../../features/settings/stores/settingsStore';

interface CardPatternBackdropProps {
  /** Highlights ambient corner glow subtly when the habit is completed */
  isCompleted?: boolean;
  /** Compact variant adjusts density */
  compact?: boolean;
}

const DIAGONAL_PATH = Array.from({ length: 28 }, (_, i) => {
  const x = i * 18 - 120;
  return `M ${x} 240 L ${x + 220} -20`;
}).join(' ');

const GRID_PATH =
  Array.from({ length: 18 }, (_, i) => `M ${i * 22} 0 V 180`).join(' ') +
  ' ' +
  Array.from({ length: 10 }, (_, i) => `M 0 ${i * 22} H 360`).join(' ');

// Single batched SVG path for all 144 micro-dots (1 draw call vs 144 native Circle views)
const DOTS_PATH = Array.from({ length: 9 })
  .flatMap((_, r) =>
    Array.from({ length: 16 }).map((__, c) => {
      const cx = 11 + c * 22;
      const cy = 11 + r * 20;
      return `M${cx - 1.35},${cy}a1.35,1.35 0 1,0 2.7,0a1.35,1.35 0 1,0 -2.7,0`;
    })
  )
  .join('');

/**
 * Live Theme-Reactive Card Surface Texture
 * Renders diagonal lines, square grid, or micro dots in ONE single SVG Path draw call
 * so screen transitions and layout switches stay instant at 120 FPS.
 */
export const CardPatternBackdrop: React.FC<CardPatternBackdropProps> = React.memo(({
  isCompleted = false,
  compact = false,
}) => {
  const pattern = useSettingsStore((s) => s.backgroundPattern);
  const accent = ACCENT_PALETTES[useSettingsStore((s) => s.accentColor)];

  const strokeColor = isCompleted ? 'rgba(110, 120, 250, 0.055)' : 'rgba(130, 140, 220, 0.04)';

  return (
    <View style={styles.container} pointerEvents="none">
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 360 180"
        preserveAspectRatio="xMidYMid slice"
        style={styles.svgFill}
      >
        {pattern === 'lines' && (
          <Path d={DIAGONAL_PATH} stroke={strokeColor} strokeWidth="1" fill="none" />
        )}
        {pattern === 'grid' && (
          <Path d={GRID_PATH} stroke={strokeColor} strokeWidth="1" fill="none" />
        )}
        {pattern === 'dots' && <Path d={DOTS_PATH} fill={strokeColor} />}
      </Svg>

      <View
        style={[
          styles.cornerGlow,
          compact && styles.cornerGlowCompact,
          {
            backgroundColor: isCompleted ? `${accent.primary}16` : `${accent.primary}0A`,
          },
        ]}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  svgFill: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  cornerGlow: {
    position: 'absolute',
    top: -32,
    right: -24,
    width: 96,
    height: 96,
    borderRadius: 48,
  },
  cornerGlowCompact: {
    width: 64,
    height: 64,
    borderRadius: 32,
    top: -22,
    right: -18,
  },
});
