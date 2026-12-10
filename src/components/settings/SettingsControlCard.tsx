import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Pressable, Switch } from 'react-native';
import { Text } from '../common/ThemedText';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { ACCENT_PALETTES, useSettingsStore } from '../../features/settings/stores/settingsStore';
import { CardPatternBackdrop } from '../home/CardPatternBackdrop';

export interface PreferenceRowItem {
  id: string;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  pillText?: string;
  toggleValue?: boolean;
  onToggle?: (val: boolean) => void;
  rightAccessory?: 'chevron' | 'pencil' | 'lock' | 'pill' | 'toggle';
  tintIconPill?: boolean;
}

interface SettingsControlCardProps {
  sectionTitle?: string;
  items: PreferenceRowItem[];
}

const AnimatedPillBadge: React.FC<{ text: string }> = React.memo(({ text }) => {
  const scale = useSharedValue(1);
  const mountedRef = useRef(false);

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    scale.value = withSequence(
      withTiming(0.88, { duration: 50 }),
      withSpring(1, { damping: 16, stiffness: 340, mass: 0.65 })
    );
  }, [text, scale]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[styles.pillBadge, animStyle]}>
      <Text style={styles.pillBadgeText}>{text}</Text>
    </Animated.View>
  );
});

/**
 * Reusable Preference & Edit Profile Card
 * Zero heavy mount worklets per row: uses instant Pressable press feedback + pill pop transitions.
 */
export const SettingsControlCard: React.FC<SettingsControlCardProps> = React.memo(({
  sectionTitle,
  items,
}) => {
  const accentKey = useSettingsStore((s) => s.accentColor);
  const accent = ACCENT_PALETTES[accentKey];

  return (
    <View style={styles.sectionWrap}>
      {Boolean(sectionTitle) && <Text style={styles.sectionTitle}>{sectionTitle}</Text>}

      <View style={styles.card}>
        <CardPatternBackdrop />

        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          const isToggle = item.rightAccessory === 'toggle' && typeof item.toggleValue === 'boolean';
          const isStatic = isToggle || item.rightAccessory === 'lock';

          const rowContent = (
            <>
              <View style={styles.leftRow}>
                <View style={[styles.iconPill, item.tintIconPill && { backgroundColor: accent.tint }]}>
                  <Ionicons
                    name={item.icon}
                    size={19}
                    color={item.tintIconPill ? accent.primary : '#1E293B'}
                  />
                </View>

                <View style={styles.textBlock}>
                  {item.tintIconPill ? (
                    <>
                      <Text style={styles.metaLabel}>{item.title}</Text>
                      <Text
                        style={[
                          styles.valueLabel,
                          !item.subtitle?.includes('@') &&
                            item.subtitle?.startsWith('Select') &&
                            styles.placeholderValue,
                        ]}
                        numberOfLines={1}
                      >
                        {item.subtitle}
                      </Text>
                    </>
                  ) : (
                    <>
                      <Text style={styles.rowTitle}>{item.title}</Text>
                      {Boolean(item.subtitle) && (
                        <Text style={styles.rowSubtitle} numberOfLines={1}>
                          {item.subtitle}
                        </Text>
                      )}
                    </>
                  )}
                </View>
              </View>

              {isToggle && item.onToggle && (
                <Switch
                  value={item.toggleValue}
                  onValueChange={item.onToggle}
                  trackColor={{ false: '#D1D5DB', true: accent.primary }}
                  thumbColor="#FFFFFF"
                  ios_backgroundColor="#D1D5DB"
                />
              )}

              {item.rightAccessory === 'pill' && item.pillText && (
                <AnimatedPillBadge text={item.pillText} />
              )}

              {(item.rightAccessory === 'chevron' || !item.rightAccessory) &&
                !isToggle &&
                !item.pillText && <Ionicons name="chevron-forward" size={17} color="#64748B" />}

              {item.rightAccessory === 'pencil' && (
                <Ionicons name="pencil-outline" size={18} color="#475569" />
              )}

              {item.rightAccessory === 'lock' && (
                <Ionicons name="lock-closed-outline" size={18} color="#475569" />
              )}
            </>
          );

          if (isStatic) {
            return (
              <View key={item.id} style={[styles.row, isLast && styles.rowLast]}>
                {rowContent}
              </View>
            );
          }

          return (
            <Pressable
              key={item.id}
              style={({ pressed }) => [
                styles.row,
                isLast && styles.rowLast,
                pressed && styles.rowPressed,
              ]}
              onPress={item.onPress}
            >
              {rowContent}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  sectionWrap: {
    marginTop: 20,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 16.5,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 10,
    paddingHorizontal: 2,
    letterSpacing: -0.2,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#ECEFF6',
    borderBottomWidth: 2,
    borderBottomColor: '#E3E8F5',
    paddingHorizontal: 14,
    overflow: 'hidden',
    shadowColor: '#1E293B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 1.5,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13.5,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F5FA',
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  rowPressed: {
    opacity: 0.72,
  },
  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
    gap: 13,
  },
  iconPill: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#F2F3F8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  textBlock: {
    flex: 1,
  },
  rowTitle: {
    fontSize: 15.5,
    fontWeight: '500',
    color: '#0F172A',
    letterSpacing: -0.1,
  },
  rowSubtitle: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
  },
  metaLabel: {
    fontSize: 12.5,
    color: '#64748B',
    fontWeight: '400',
  },
  valueLabel: {
    fontSize: 15.5,
    fontWeight: '500',
    color: '#0F172A',
    marginTop: 2,
  },
  placeholderValue: {
    color: '#64748B',
    fontWeight: '400',
  },
  pillBadge: {
    backgroundColor: '#ECEEF5',
    paddingHorizontal: 13,
    paddingVertical: 6.5,
    borderRadius: 16,
  },
  pillBadgeText: {
    fontSize: 13.5,
    fontWeight: '500',
    color: '#0F172A',
  },
});
