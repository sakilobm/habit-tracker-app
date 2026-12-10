import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Switch,
} from 'react-native';
import { Text, TextInput } from '../common/ThemedText';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withTiming } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { APP_INFO } from '../../constants/appConfig';
import { ProfileSettingsState, ProfileSheetType } from '../../features/profile/hooks/useProfileSettings';
import { HabitWithStatus } from '../../types/habit';

interface ProfileActionModalsProps {
  activeSheet: ProfileSheetType;
  settings: ProfileSettingsState;
  habits: HabitWithStatus[];
  categoryBreakdown: { category: string; count: number }[];
  onClose: () => void;
  onSaveProfile: (name: string, email: string) => void;
  onUpdateSetting: <K extends keyof ProfileSettingsState>(key: K, value: ProfileSettingsState[K]) => void;
  onShareExport: () => void;
}

const LANGUAGES = ['English (US)', 'English (UK)', 'Tamil (தமிழ்)'];

/**
 * Interactive Bottom Sheet Modals for Profile & Settings actions
 */
export const ProfileActionModals: React.FC<ProfileActionModalsProps> = React.memo(({
  activeSheet,
  settings,
  habits,
  categoryBreakdown,
  onClose,
  onSaveProfile,
  onUpdateSetting,
  onShareExport,
}) => {
  const [draftName, setDraftName] = useState(settings.name);
  const [draftEmail, setDraftEmail] = useState(settings.email);
  const sheetY = useSharedValue(64);
  const sheetOpacity = useSharedValue(0);

  useEffect(() => {
    if (activeSheet) {
      sheetY.value = 64;
      sheetOpacity.value = 0;
      sheetY.value = withSpring(0, { damping: 24, stiffness: 300, mass: 0.75 });
      sheetOpacity.value = withTiming(1, { duration: 170 });
    }
    if (activeSheet === 'edit_profile') {
      setDraftName(settings.name);
      setDraftEmail(settings.email);
    }
  }, [activeSheet, settings.name, settings.email, sheetY, sheetOpacity]);

  const sheetAnimStyle = useAnimatedStyle(() => ({
    opacity: sheetOpacity.value,
    transform: [{ translateY: sheetY.value }],
  }));

  if (!activeSheet) return null;

  const renderContent = () => {
    switch (activeSheet) {
      case 'edit_profile':
        return (
          <>
            <Text style={styles.sheetTitle}>Edit Profile</Text>
            <Text style={styles.fieldLabel}>Display Name</Text>
            <TextInput
              style={styles.input}
              value={draftName}
              onChangeText={setDraftName}
              placeholder="Your name"
              placeholderTextColor="#94A3B8"
            />
            <Text style={styles.fieldLabel}>Email Address</Text>
            <TextInput
              style={styles.input}
              value={draftEmail}
              onChangeText={setDraftEmail}
              placeholder="email@example.com"
              placeholderTextColor="#94A3B8"
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={() => onSaveProfile(draftName, draftEmail)}
            >
              <Text style={styles.primaryBtnText}>Save Changes</Text>
            </TouchableOpacity>
          </>
        );

      case 'preferences':
        return (
          <>
            <Text style={styles.sheetTitle}>Preferences</Text>
            <View style={styles.toggleRow}>
              <View>
                <Text style={styles.rowTitle}>Haptic Feedback</Text>
                <Text style={styles.rowSub}>Tactile response on habit check-ins</Text>
              </View>
              <Switch
                value={settings.hapticsEnabled}
                onValueChange={(v) => onUpdateSetting('hapticsEnabled', v)}
                trackColor={{ false: '#CBD5E1', true: '#7C83FD' }}
                thumbColor="#FFFFFF"
              />
            </View>
            <View style={styles.toggleRow}>
              <View>
                <Text style={styles.rowTitle}>Start Week on Monday</Text>
                <Text style={styles.rowSub}>Align calendars & progress charts</Text>
              </View>
              <Switch
                value={settings.weekStartsOnMonday}
                onValueChange={(v) => onUpdateSetting('weekStartsOnMonday', v)}
                trackColor={{ false: '#CBD5E1', true: '#7C83FD' }}
                thumbColor="#FFFFFF"
              />
            </View>
          </>
        );

      case 'language':
        return (
          <>
            <Text style={styles.sheetTitle}>App Language</Text>
            {LANGUAGES.map((lang) => {
              const selected = settings.language === lang;
              return (
                <TouchableOpacity
                  key={lang}
                  style={[styles.optionRow, selected && styles.optionRowSelected]}
                  onPress={() => {
                    onUpdateSetting('language', lang);
                    onClose();
                  }}
                >
                  <Text style={[styles.optionText, selected && styles.optionTextSelected]}>{lang}</Text>
                  {selected && <Ionicons name="checkmark-circle" size={20} color="#7C83FD" />}
                </TouchableOpacity>
              );
            })}
          </>
        );

      case 'reminders':
        return (
          <>
            <Text style={styles.sheetTitle}>Reminders & Notifications</Text>
            <View style={styles.toggleRow}>
              <View>
                <Text style={styles.rowTitle}>Morning Kickstart (8:00 AM)</Text>
                <Text style={styles.rowSub}>Daily gentle nudge for morning habits</Text>
              </View>
              <Switch
                value={settings.morningReminderEnabled}
                onValueChange={(v) => onUpdateSetting('morningReminderEnabled', v)}
                trackColor={{ false: '#CBD5E1', true: '#7C83FD' }}
                thumbColor="#FFFFFF"
              />
            </View>
            <View style={styles.toggleRow}>
              <View>
                <Text style={styles.rowTitle}>Evening Wrap-Up (9:00 PM)</Text>
                <Text style={styles.rowSub}>Reminder before the day ends</Text>
              </View>
              <Switch
                value={settings.eveningReminderEnabled}
                onValueChange={(v) => onUpdateSetting('eveningReminderEnabled', v)}
                trackColor={{ false: '#CBD5E1', true: '#7C83FD' }}
                thumbColor="#FFFFFF"
              />
            </View>
          </>
        );

      case 'categories':
        return (
          <>
            <Text style={styles.sheetTitle}>Habit Categories</Text>
            {categoryBreakdown.map((item) => (
              <View key={item.category} style={styles.optionRow}>
                <Text style={[styles.optionText, { textTransform: 'capitalize' }]}>{item.category}</Text>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{item.count} habits</Text>
                </View>
              </View>
            ))}
          </>
        );

      case 'export_data':
        return (
          <>
            <Text style={styles.sheetTitle}>Import or Export Data</Text>
            <Text style={styles.bodyCopy}>
              Local SQLite vault contains {habits.length} active habits and daily completion logs ready to export as JSON.
            </Text>
            <TouchableOpacity style={styles.primaryBtn} onPress={onShareExport}>
              <Text style={styles.primaryBtnText}>Export JSON Backup</Text>
            </TouchableOpacity>
          </>
        );

      case 'app_lock':
        return (
          <>
            <Text style={styles.sheetTitle}>App Lock</Text>
            <View style={styles.toggleRow}>
              <View>
                <Text style={styles.rowTitle}>Require Device Biometrics / PIN</Text>
                <Text style={styles.rowSub}>Protect habit notes and private logs</Text>
              </View>
              <Switch
                value={settings.appLockEnabled}
                onValueChange={(v) => onUpdateSetting('appLockEnabled', v)}
                trackColor={{ false: '#CBD5E1', true: '#7C83FD' }}
                thumbColor="#FFFFFF"
              />
            </View>
          </>
        );

      case 'upgrade_pro':
        return (
          <>
            <Text style={styles.sheetTitle}>{`${APP_INFO.name} Premium`}</Text>
            <Text style={styles.bodyCopy}>
              Unlimited habits, deep multi-year analytics, custom themes, and AI routine suggestions are unlocked in your local dev build.
            </Text>
            <TouchableOpacity style={styles.primaryBtn} onPress={onClose}>
              <Text style={styles.primaryBtnText}>Continue Exploring</Text>
            </TouchableOpacity>
          </>
        );

      case 'sign_out':
        return (
          <>
            <Text style={styles.sheetTitle}>Sign Out</Text>
            <Text style={styles.bodyCopy}>
              Are you sure you want to log out? Your local SQLite habits remain safely stored on this device.
            </Text>
            <TouchableOpacity style={styles.dangerBtn} onPress={onClose}>
              <Text style={styles.primaryBtnText}>Confirm Sign Out</Text>
            </TouchableOpacity>
          </>
        );

      default:
        return (
          <>
            <Text style={styles.sheetTitle}>{`${APP_INFO.name} · v${APP_INFO.version}`}</Text>
            <Text style={styles.bodyCopy}>
              All local SQLite storage, offline streak tracking, and settings controls are active on your device.
            </Text>
            <TouchableOpacity style={styles.primaryBtn} onPress={onClose}>
              <Text style={styles.primaryBtnText}>Got it</Text>
            </TouchableOpacity>
          </>
        );
    }
  };

  return (
    <Modal visible={Boolean(activeSheet)} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
        <Animated.View style={[styles.sheet, sheetAnimStyle]}>
          <TouchableOpacity activeOpacity={1} onPress={() => {}}>
            <View style={styles.handle} />
            {renderContent()}
          </TouchableOpacity>
        </Animated.View>
      </TouchableOpacity>
    </Modal>
  );
});

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 32,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E2E8F0',
    alignSelf: 'center',
    marginBottom: 16,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 14,
  },
  fieldLabel: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#64748B',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#F6F7FB',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#0F172A',
    borderWidth: 1,
    borderColor: '#E5E9F5',
    marginBottom: 14,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F5FA',
  },
  rowTitle: { fontSize: 15, fontWeight: '600', color: '#0F172A' },
  rowSub: { fontSize: 12.5, color: '#64748B', marginTop: 2 },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: '#F6F7FB',
    marginBottom: 8,
  },
  optionRowSelected: {
    backgroundColor: '#EEF0FE',
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  optionText: { fontSize: 15, fontWeight: '600', color: '#1E293B' },
  optionTextSelected: { color: '#4F46E5' },
  badge: {
    backgroundColor: '#EEF0FE',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  badgeText: { fontSize: 12, fontWeight: '700', color: '#4F46E5' },
  bodyCopy: {
    fontSize: 14,
    lineHeight: 20,
    color: '#475569',
    marginBottom: 18,
  },
  primaryBtn: {
    backgroundColor: '#7C83FD',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 6,
  },
  dangerBtn: {
    backgroundColor: '#D62828',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 6,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
