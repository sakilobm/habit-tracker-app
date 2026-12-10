import React, { useId } from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Circle, Defs, Path, Pattern, Rect } from 'react-native-svg';
import { useSettingsStore } from '../../features/settings/stores/settingsStore';

interface CardPatternBackdropProps {
  /** Highlights ambient corner glow subtly when the habit is completed */
  isCompleted?: boolean;
  /** Compact variant adjusts density */
  compact?: boolean;
}

/**
 * Live Theme-Reactive Card Surface Texture
 * Uses userSpaceOnUse SVG <Pattern> tiling (never viewBox scaling) so diagonal lines,
 * grid lines, and micro-dots keep exact spacing & thickness on any card height at 120 FPS.
 */
export const CardPatternBackdrop: React.FC<CardPatternBackdropProps> = React.memo(({
  isCompleted = false,
}) => {
  const pattern = useSettingsStore((s) => s.backgroundPattern);
  const rawId = useId();
  const patternId = `card_pat_${rawId.replace(/[^a-zA-Z0-9_]/g, '')}`;

  const strokeColor = isCompleted ? 'rgba(110, 120, 250, 0.068)' : 'rgba(130, 140, 220, 0.055)';

  return (
    <View style={styles.container} pointerEvents="none">
      <Svg width="100%" height="100%" style={styles.svgFill}>
        <Defs>
          {pattern === 'lines' && (
            <Pattern
              id={patternId}
              width={8}
              height={8}
              patternUnits="userSpaceOnUse"
            >
              <Path
                d="M -1 9 L 9 -1 M -1 1 L 1 -1 M 7 9 L 9 7"
                stroke={strokeColor}
                strokeWidth={0.9}
                fill="none"
              />
            </Pattern>
          )}
          {pattern === 'grid' && (
            <Pattern
              id={patternId}
              width={13}
              height={13}
              patternUnits="userSpaceOnUse"
            >
              <Path
                d="M 13 0 L 0 0 0 13"
                stroke={strokeColor}
                strokeWidth={1}
                fill="none"
              />
            </Pattern>
          )}
          {pattern === 'dots' && (
            <Pattern
              id={patternId}
              width={12}
              height={11}
              patternUnits="userSpaceOnUse"
            >
              <Circle cx={6} cy={5.5} r={1.05} fill={strokeColor} />
            </Pattern>
          )}
        </Defs>
        <Rect x={0} y={0} width="100%" height="100%" fill={`url(#${patternId})`} />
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
    right: 0,
    bottom: 0,
  },
});
