import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';

interface CardPatternBackdropProps {
  /** Highlights ambient corner glow subtly when the habit is completed */
  isCompleted?: boolean;
  /** Compact variant adjusts density */
  compact?: boolean;
}

// Single batched SVG path representing diagonal hairline pinstripes (1 draw call vs 18 native Views)
const DIAGONAL_PATH = Array.from({ length: 28 }, (_, i) => {
  const x = i * 18 - 120;
  return `M ${x} 240 L ${x + 220} -20`;
}).join(' ');

/**
 * Ultra-Lightweight Card Surface Texture
 * Renders all diagonal stationery pinstripes in a single SVG Path draw call
 * plus one soft ambient top-right corner wash, keeping text crisp & mount instant.
 */
export const CardPatternBackdrop: React.FC<CardPatternBackdropProps> = React.memo(({
  isCompleted = false,
  compact = false,
}) => {
  return (
    <View style={styles.container} pointerEvents="none">
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 360 180"
        preserveAspectRatio="xMidYMid slice"
        style={styles.svgFill}
      >
        <Path
          d={DIAGONAL_PATH}
          stroke={isCompleted ? 'rgba(110, 120, 250, 0.055)' : 'rgba(130, 140, 220, 0.04)'}
          strokeWidth="1"
          fill="none"
        />
      </Svg>

      <View
        style={[
          styles.cornerGlow,
          compact && styles.cornerGlowCompact,
          {
            backgroundColor: isCompleted
              ? 'rgba(124, 131, 253, 0.08)'
              : 'rgba(124, 131, 253, 0.035)',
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
