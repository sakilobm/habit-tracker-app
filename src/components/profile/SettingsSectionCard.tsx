import React from 'react';
import { View, StyleSheet, Pressable, Switch } from 'react-native';
import { Text } from '../common/ThemedText';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path, Rect } from 'react-native-svg';

export interface SettingsRowConfig {
  id: string;
  icon: keyof typeof Ionicons.glyphMap;
  customGlyph?: 'habit_order';
  title: string;
  subtitle?: string;
  onPress?: () => void;
  toggleValue?: boolean;
  onToggleChange?: (value: boolean) => void;
}

interface SettingsSectionCardProps {
  title: string;
  items: SettingsRowConfig[];
}

const SQUIRCLE_STRIPE_PATH =
  'M -4 8 L 8 -4 M -4 14 L 14 -4 M -4 20 L 20 -4 M -4 26 L 26 -4 M -4 32 L 32 -4 M -4 38 L 38 -4 M 0 42 L 42 0 M 6 42 L 42 6 M 12 42 L 42 12 M 18 42 L 42 18 M 24 42 L 42 24 M 30 42 L 42 30';

/**
 * Grouped Settings Section Card
 * Renders a section title and a crisp white rounded card containing rows with
 * diagonal-textured squircle icon pills, titles, subtitles, chevrons, or switches.
 */
export const SettingsSectionCard: React.FC<SettingsSectionCardProps> = React.memo(({ title, items }) => {
  return (
    <View style={styles.sectionContainer}>
      <Text style={styles.sectionTitle}>{title}</Text>

      <View style={styles.card}>
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          const isToggleRow = typeof item.toggleValue === 'boolean' && Boolean(item.onToggleChange);

          const rowContent = (
            <>
              <View style={styles.leftRow}>
                <View style={styles.iconSquircle}>
                  <Svg width={40} height={40} viewBox="0 0 40 40" style={styles.squirclePattern} pointerEvents="none">
                    <Path d={SQUIRCLE_STRIPE_PATH} stroke="rgba(148,163,184,0.14)" strokeWidth={1.2} />
                  </Svg>
                  {item.customGlyph === 'habit_order' ? (
                    <Svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                      <Rect x="2.2" y="4.2" width="15.6" height="4.4" rx="2.2" stroke="#1E293B" strokeWidth="1.6" />
                      <Rect x="2.2" y="11.4" width="15.6" height="4.4" rx="2.2" stroke="#1E293B" strokeWidth="1.6" />
                    </Svg>
                  ) : (
                    <Ionicons name={item.icon} size={20} color="#1E293B" />
                  )}
                </View>

                <View style={styles.textBlock}>
                  <Text style={styles.rowTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                  {Boolean(item.subtitle) && (
                    <Text style={styles.rowSubtitle} numberOfLines={1}>
                      {item.subtitle}
                    </Text>
                  )}
                </View>
              </View>

              {isToggleRow ? (
                <Switch
                  value={item.toggleValue}
                  onValueChange={item.onToggleChange}
                  trackColor={{ false: '#CBD5E1', true: '#7C83FD' }}
                  thumbColor="#FFFFFF"
                  ios_backgroundColor="#CBD5E1"
                />
              ) : (
                <Ionicons name="chevron-forward" size={17} color="#64748B" />
              )}
            </>
          );

          if (isToggleRow) {
            return (
              <View key={item.id} style={[styles.row, isLast && styles.rowLast]}>
                {rowContent}
              </View>
            );
          }

          return (
            <Pressable
              key={item.id}
              style={({ pressed }) => [styles.row, isLast && styles.rowLast, pressed && { opacity: 0.7 }]}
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

interface SignOutCardProps {
  onPress: () => void;
}

/**
 * Standalone Rose-Tinted Sign Out Card
 */
export const SignOutCard: React.FC<SignOutCardProps> = React.memo(({ onPress }) => (
  <View style={styles.signOutWrapper}>
    <Pressable style={({ pressed }) => [styles.signOutCard, pressed && { opacity: 0.78 }]} onPress={onPress}>
      <View style={styles.leftRow}>
        <View style={styles.signOutIconBox}>
          <Ionicons name="log-out-outline" size={20} color="#FFFFFF" />
        </View>
        <View style={styles.textBlock}>
          <Text style={styles.signOutTitle}>Sign Out</Text>
          <Text style={styles.rowSubtitle}>Logout from the app</Text>
        </View>
      </View>
      <Ionicons name="chevron-forward" size={17} color="#64748B" />
    </Pressable>
  </View>
));

const styles = StyleSheet.create({
  sectionContainer: {
    paddingHorizontal: 16,
    marginTop: 22,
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
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F5FA',
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
    gap: 13,
  },
  iconSquircle: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: '#F2F3F8',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  squirclePattern: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  textBlock: {
    flex: 1,
  },
  rowTitle: {
    fontSize: 15.5,
    fontWeight: '600',
    color: '#0F172A',
    letterSpacing: -0.15,
  },
  rowSubtitle: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
  },
  signOutWrapper: {
    paddingHorizontal: 16,
    marginTop: 22,
  },
  signOutCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F5E4E6',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#ECCFD4',
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  signOutIconBox: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: '#D62828',
    justifyContent: 'center',
    alignItems: 'center',
  },
  signOutTitle: {
    fontSize: 15.5,
    fontWeight: '700',
    color: '#1E293B',
  },
});
