import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AccentDefinition, HomeCardStyle } from '../../features/settings/stores/settingsStore';
import { CardPatternBackdrop } from './CardPatternBackdrop';

interface HabitCardSurfaceStyles {
  container: ViewStyle;
  useFilledIcon: boolean;
  iconHalo: boolean;
  metaMode: 'full' | 'chips' | 'schedule_only' | 'none';
  isCompact: boolean;
  isGlassTray: boolean;
  usesTintedCheck: boolean;
}

/**
 * Resolves uniform surface styling, icon treatment, and metadata density
 * for any HomeCardStyle preset across both Home cards and Settings previews.
 */
export function getCardPresetAppearance(
  cardStyle: HomeCardStyle,
  accent: AccentDefinition
): HabitCardSurfaceStyles {
  switch (cardStyle) {
    case 'liquid_glass':
      return {
        container: {
          backgroundColor: '#FCFDFF',
          borderColor: '#FFFFFF',
          borderBottomColor: '#E2E8F4',
          borderWidth: 1.5,
          borderBottomWidth: 2,
          shadowColor: '#1E293B',
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: 0.08,
          shadowRadius: 8,
          elevation: 3,
        },
        useFilledIcon: false,
        iconHalo: false,
        metaMode: 'full',
        isCompact: false,
        isGlassTray: true,
        usesTintedCheck: false,
      };
    case 'aurora':
      return {
        container: {
          backgroundColor: '#FFFFFF',
          borderColor: '#EAEEF9',
          borderBottomColor: '#DCE2F5',
          shadowColor: '#6366F1',
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: 0.08,
          shadowRadius: 9,
          elevation: 2.5,
        },
        useFilledIcon: false,
        iconHalo: false,
        metaMode: 'full',
        isCompact: false,
        isGlassTray: true,
        usesTintedCheck: true,
      };
    case 'halo':
      return {
        container: {
          backgroundColor: '#FFFFFF',
          borderColor: '#ECEFF7',
          borderBottomColor: '#E1E6F2',
          shadowColor: '#1E293B',
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: 0.06,
          shadowRadius: 8,
          elevation: 2,
        },
        useFilledIcon: false,
        iconHalo: true,
        metaMode: 'chips',
        isCompact: false,
        isGlassTray: true,
        usesTintedCheck: false,
      };
    case 'crystal':
      return {
        container: {
          backgroundColor: '#FFFFFF',
          borderColor: accent.soft,
          borderBottomColor: accent.soft,
          borderWidth: 1.25,
          borderBottomWidth: 1.6,
          shadowColor: accent.primary,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.09,
          shadowRadius: 7,
          elevation: 2,
        },
        useFilledIcon: false,
        iconHalo: false,
        metaMode: 'full',
        isCompact: false,
        isGlassTray: true,
        usesTintedCheck: true,
      };
    case 'frost':
      return {
        container: {
          backgroundColor: '#FDFDFF',
          borderColor: '#FFFFFF',
          borderBottomColor: '#E7EBF4',
          borderWidth: 1.5,
          borderBottomWidth: 2,
          shadowColor: '#0F172A',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.07,
          shadowRadius: 10,
          elevation: 3,
        },
        useFilledIcon: false,
        iconHalo: false,
        metaMode: 'schedule_only',
        isCompact: false,
        isGlassTray: true,
        usesTintedCheck: false,
      };
    case 'tinted':
      return {
        container: {
          backgroundColor: accent.tint,
          borderColor: accent.soft,
          borderBottomColor: accent.soft,
          shadowOpacity: 0.02,
          elevation: 1,
        },
        useFilledIcon: true,
        iconHalo: false,
        metaMode: 'full',
        isCompact: false,
        isGlassTray: false,
        usesTintedCheck: true,
      };
    case 'glow':
      return {
        container: {
          backgroundColor: '#FFFFFF',
          borderColor: accent.soft,
          borderBottomColor: '#E0E5F5',
        },
        useFilledIcon: false,
        iconHalo: false,
        metaMode: 'full',
        isCompact: false,
        isGlassTray: false,
        usesTintedCheck: false,
      };
    case 'ribbon':
      return {
        container: {
          backgroundColor: '#FFFFFF',
          borderColor: '#E9EDF7',
          borderBottomColor: '#E1E6F4',
        },
        useFilledIcon: false,
        iconHalo: false,
        metaMode: 'full',
        isCompact: false,
        isGlassTray: false,
        usesTintedCheck: false,
      };
    case 'chips':
      return {
        container: {
          backgroundColor: '#FFFFFF',
          borderColor: '#E9EDF7',
          borderBottomColor: '#E1E6F4',
        },
        useFilledIcon: false,
        iconHalo: false,
        metaMode: 'chips',
        isCompact: false,
        isGlassTray: false,
        usesTintedCheck: false,
      };
    case 'outline':
      return {
        container: {
          backgroundColor: '#FFFFFF',
          borderColor: accent.primary,
          borderBottomColor: accent.primary,
          borderWidth: 1.5,
          borderBottomWidth: 1.6,
          shadowOpacity: 0,
          elevation: 0,
        },
        useFilledIcon: false,
        iconHalo: false,
        metaMode: 'schedule_only',
        isCompact: false,
        isGlassTray: false,
        usesTintedCheck: false,
      };
    case 'compact':
      return {
        container: {
          backgroundColor: '#FFFFFF',
          borderColor: '#E9EDF7',
          borderBottomColor: '#E1E6F4',
        },
        useFilledIcon: true,
        iconHalo: false,
        metaMode: 'schedule_only',
        isCompact: true,
        isGlassTray: false,
        usesTintedCheck: false,
      };
    case 'minimal':
      return {
        container: {
          backgroundColor: '#F3F4F8',
          borderWidth: 0,
          borderBottomWidth: 0,
          shadowOpacity: 0,
          elevation: 0,
        },
        useFilledIcon: false,
        iconHalo: false,
        metaMode: 'none',
        isCompact: true,
        isGlassTray: false,
        usesTintedCheck: false,
      };
    case 'classic':
    default:
      return {
        container: {
          backgroundColor: '#FFFFFF',
          borderColor: '#E9EDF7',
          borderBottomColor: '#E1E6F4',
        },
        useFilledIcon: true,
        iconHalo: false,
        metaMode: 'full',
        isCompact: false,
        isGlassTray: false,
        usesTintedCheck: false,
      };
  }
}

interface HabitCardSurfaceDecorProps {
  cardStyle: HomeCardStyle;
  accent: AccentDefinition;
  isCompleted?: boolean;
  uid?: string;
}

/**
 * Full-bleed native LinearGradient & surface backdrop layer.
 * Uses GPU-accelerated expo-linear-gradient so cards stretch 100% cleanly at any aspect ratio
 * with zero SVG clipping artifacts on Android.
 */
export const HabitCardSurfaceDecor: React.FC<HabitCardSurfaceDecorProps> = React.memo(({
  cardStyle,
  accent,
  isCompleted = false,
}) => {
  if (cardStyle === 'classic') {
    return <CardPatternBackdrop isCompleted={isCompleted} />;
  }

  if (cardStyle === 'ribbon') {
    return <View style={[styles.ribbonBar, { backgroundColor: accent.primary }]} pointerEvents="none" />;
  }

  if (cardStyle === 'glow') {
    return (
      <LinearGradient
        colors={[accent.soft, accent.tint, '#FFFFFF']}
        locations={[0, 0.42, 0.92]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.9, y: 0.85 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
    );
  }

  if (cardStyle === 'crystal') {
    return (
      <LinearGradient
        colors={['#FFFFFF', accent.tint, accent.soft]}
        locations={[0.05, 0.55, 1]}
        start={{ x: 0, y: 0.1 }}
        end={{ x: 1, y: 0.9 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
    );
  }

  if (cardStyle === 'aurora') {
    return (
      <LinearGradient
        colors={['#FFFFFF', accent.tint, accent.soft, accent.tint]}
        locations={[0, 0.35, 0.72, 1]}
        start={{ x: 0, y: 0.25 }}
        end={{ x: 1, y: 0.75 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
    );
  }

  if (cardStyle === 'liquid_glass' || cardStyle === 'frost') {
    return (
      <LinearGradient
        colors={['#FFFFFF', '#F8FAFF', '#EEF2F8']}
        locations={[0, 0.5, 1]}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.2, y: 1 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
    );
  }

  return null;
});

const styles = StyleSheet.create({
  ribbonBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4.5,
  },
});
