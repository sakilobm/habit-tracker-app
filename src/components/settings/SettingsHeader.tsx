import React from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { Text } from '../common/ThemedText';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface SettingsHeaderProps {
  title: string;
  onBack?: () => void;
  rightElement?: React.ReactNode;
}

/**
 * Clean Minimal Settings Sub-Screen Header (< Title)
 * Pixel-matched to Routinr Edit Profile, Preferences, Colors & Style screens.
 */
export const SettingsHeader: React.FC<SettingsHeaderProps> = React.memo(({ title, onBack, rightElement }) => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const padTop = Math.max(insets.top, 20) + 6;

  return (
    <View style={[styles.container, { paddingTop: padTop }]}>
      <StatusBar style="dark" />
      <View style={styles.row}>
        <Pressable
          style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.6 }]}
          onPress={onBack ?? (() => router.back())}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="chevron-back" size={22} color="#0F172A" />
        </Pressable>
        <Text style={styles.title}>{title}</Text>
        {rightElement ? <View style={styles.rightWrap}>{rightElement}</View> : null}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EEF1F7',
    paddingBottom: 12,
    paddingHorizontal: 14,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  backBtn: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    flex: 1,
    fontSize: 18.5,
    fontWeight: '600',
    color: '#0F172A',
    letterSpacing: -0.2,
  },
  rightWrap: {
    marginLeft: 8,
  },
});
