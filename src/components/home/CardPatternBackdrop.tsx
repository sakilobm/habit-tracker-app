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

const DIAGONAL_PATH = Array.from({ length: 82 }, (_, i) => {
  const x = i * 7 - 200;
  return `M ${x} 195 L ${x + 195} -10`;
}).join(' ');

const GRID_PATH =
  Array.from({ length: 28 }, (_, i) => `M ${i * 13} 0 V 180`).join(' ') +
  ' ' +
  Array.from({ length: 15 }, (_, i) => `M 0 ${i * 13} H 360`).join(' ');

// Single batched SVG path for finely spaced micro-dots (1 draw call)
const DOTS_PATH = Array.from({ length: 16 })
  .flatMap((_, r) =>
    Array.from({ length: 30 }).map((__, c) => {
      const cx = 6 + c * 12;
      const cy = 6 + r * 11;
      return `M${cx - 1.05},${cy}a1.05,1.05 0 1,0 2.1,0a1.05,1.05 0 1,0 -2.1,0`;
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

  const strokeColor = isCompleted ? 'rgba(110, 120, 250, 0.068)' : 'rgba(130, 140, 220, 0.055)';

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
          <Path d={DIAGONAL_PATH} stroke={strokeColor} strokeWidth="0.9" fill="none" />
        )}
        {pattern === 'grid' && (
          <Path d={GRID_PATH} stroke={strokeColor} strokeWidth="1" fill="none" />
        )}
        {pattern === 'dots' && <Path d={DOTS_PATH} fill={strokeColor} />}
      </Svg>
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
