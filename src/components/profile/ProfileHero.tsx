import React from 'react';
import { View, StyleSheet, TouchableOpacity, useWindowDimensions } from 'react-native';
import { Text } from '../common/ThemedText';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Defs, Pattern, Line, Rect, RadialGradient, Stop, Mask } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ACCENT_PALETTES, useSettingsStore } from '../../features/settings/stores/settingsStore';

interface ProfileHeroProps {
  name: string;
  email: string;
  onEditPress?: () => void;
}

/**
 * Profile Hero Card (Pixel-Matched to Routinr Profile Screen)
 * #7C83FD header with radial-faded 22x22 spotlight grid & accent tiles behind avatar,
 * thick white inner avatar frame, lavender edit pencil badge, name & email.
 */
export const ProfileHero: React.FC<ProfileHeroProps> = React.memo(({ name, email, onEditPress }) => {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const accent = ACCENT_PALETTES[useSettingsStore((s) => s.accentColor)];
  const padTop = Math.max(insets.top, 24) + 36;
  const heroHeight = padTop + 196;
  const cx = width / 2;
  const cy = padTop + 52;

  return (
    <View style={[styles.container, { paddingTop: padTop, minHeight: heroHeight, backgroundColor: accent.primary }]}>
      {/* Spotlight Grid Backdrop with Subtle Accent Tiles */}
      <Svg width={width} height={heroHeight + 10} style={styles.gridSvg} pointerEvents="none">
        <Defs>
          <Pattern id="profileHeroGrid" width="22" height="22" patternUnits="userSpaceOnUse">
            <Line x1="22" y1="0" x2="22" y2="22" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
            <Line x1="0" y1="22" x2="22" y2="22" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
          </Pattern>
          <RadialGradient id="gridFadeGrad" cx="50%" cy="46%" r="44%">
            <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
            <Stop offset="62%" stopColor="#FFFFFF" stopOpacity="0.45" />
            <Stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </RadialGradient>
          <Mask id="gridSpotlightMask">
            <Rect x="0" y="0" width={width} height={heroHeight + 10} fill="url(#gridFadeGrad)" />
          </Mask>
        </Defs>

        <Rect
          x={cx - 120}
          y={cy - 106}
          width="240"
          height="212"
          fill="url(#profileHeroGrid)"
          mask="url(#gridSpotlightMask)"
        />
        {/* Subtle filled grid accent squares matching Routinr spotlight */}
        <Rect x={cx - 72} y={cy - 18} width="22" height="22" fill="rgba(255,255,255,0.07)" />
        <Rect x={cx + 50} y={cy - 40} width="22" height="22" fill="rgba(255,255,255,0.06)" />
        <Rect x={cx + 28} y={cy + 26} width="22" height="22" fill="rgba(255,255,255,0.07)" />
      </Svg>

      {/* Avatar Double-Halo Ring + Pencil Edit Badge */}
      <TouchableOpacity style={styles.avatarOuterHalo} onPress={onEditPress} activeOpacity={0.85}>
        <View style={styles.avatarInnerRing}>
          <View style={[styles.avatar, { backgroundColor: accent.deep }]}>
            <Ionicons name="person" size={32} color="#FFFFFF" />
          </View>
        </View>
        <View style={[styles.editBadge, { backgroundColor: accent.primary }]}>
          <Ionicons name="pencil" size={12} color="#FFFFFF" />
        </View>
      </TouchableOpacity>

      {/* Display Name & Email */}
      <Text style={styles.nameText}>{name}</Text>
      <Text style={styles.emailText}>{email}</Text>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#7C83FD',
    paddingBottom: 28,
    alignItems: 'center',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    overflow: 'hidden',
    position: 'relative',
  },
  gridSvg: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  avatarOuterHalo: {
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: 'rgba(255, 255, 255, 0.24)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    position: 'relative',
  },
  avatarInnerRing: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#545EE8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  editBadge: {
    position: 'absolute',
    bottom: 13,
    right: 12,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#7C83FD',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#1E293B',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.16,
    shadowRadius: 3,
    elevation: 3,
  },
  nameText: {
    fontSize: 19,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 5,
    letterSpacing: -0.2,
  },
  emailText: {
    fontSize: 13.5,
    color: 'rgba(255, 255, 255, 0.88)',
    fontWeight: '400',
  },
});
