import React, { useEffect } from 'react';
import { View, StyleSheet, Modal, TouchableOpacity, ScrollView } from 'react-native';
import { Text, TextInput } from '../common/ThemedText';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withTiming } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { EditProfilePickerType } from '../../features/settings/hooks/useEditProfile';
import { ACCENT_PALETTES, useSettingsStore } from '../../features/settings/stores/settingsStore';

interface EditProfilePickersProps {
  activePicker: EditProfilePickerType;
  draftName: string;
  draftBirthday: string;
  draftGender: string;
  draftLocation: string;
  onChangeName: (v: string) => void;
  onChangeBirthday: (v: string) => void;
  onChangeGender: (v: string) => void;
  onChangeLocation: (v: string) => void;
  onClose: () => void;
}

const GENDERS = ['Male', 'Female', 'Non-binary', 'Prefer not to say'];
const LOCATIONS = [
  'Asia/Kolkata',
  'Asia/Dubai',
  'Asia/Singapore',
  'Europe/London',
  'America/New_York',
  'America/Los_Angeles',
];
const QUICK_BIRTHDAYS = [
  '1998-05-14',
  '1999-08-22',
  '2000-01-15',
  '2001-11-03',
  '2002-06-19',
];

/**
 * Interactive Modal Pickers for Edit Profile fields
 */
export const EditProfilePickers: React.FC<EditProfilePickersProps> = React.memo(({
  activePicker,
  draftName,
  draftBirthday,
  draftGender,
  draftLocation,
  onChangeName,
  onChangeBirthday,
  onChangeGender,
  onChangeLocation,
  onClose,
}) => {
  const accent = ACCENT_PALETTES[useSettingsStore((s) => s.accentColor)];
  const sheetY = useSharedValue(64);
  const sheetOpacity = useSharedValue(0);

  useEffect(() => {
    if (activePicker) {
      sheetY.value = 64;
      sheetOpacity.value = 0;
      sheetY.value = withSpring(0, { damping: 24, stiffness: 300, mass: 0.75 });
      sheetOpacity.value = withTiming(1, { duration: 170 });
    }
  }, [activePicker, sheetY, sheetOpacity]);

  const sheetAnimStyle = useAnimatedStyle(() => ({
    opacity: sheetOpacity.value,
    transform: [{ translateY: sheetY.value }],
  }));

  if (!activePicker) return null;

  return (
    <Modal visible={Boolean(activePicker)} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
        <Animated.View style={[styles.sheet, sheetAnimStyle]}>
          <TouchableOpacity activeOpacity={1} onPress={() => {}}>
          <View style={styles.handle} />

          {activePicker === 'name' && (
            <>
              <Text style={styles.title}>Full Name</Text>
              <TextInput
                style={styles.input}
                value={draftName}
                onChangeText={onChangeName}
                placeholder="Enter your full name"
                placeholderTextColor="#94A3B8"
                autoFocus
              />
              <TouchableOpacity
                style={[styles.primaryBtn, { backgroundColor: accent.primary }]}
                onPress={onClose}
              >
                <Text style={styles.primaryBtnText}>Done</Text>
              </TouchableOpacity>
            </>
          )}

          {activePicker === 'birthday' && (
            <>
              <Text style={styles.title}>Birthday</Text>
              <TextInput
                style={styles.input}
                value={draftBirthday}
                onChangeText={onChangeBirthday}
                placeholder="YYYY-MM-DD (e.g. 2000-05-14)"
                placeholderTextColor="#94A3B8"
              />
              <Text style={styles.subLabel}>Quick presets</Text>
              <View style={styles.chipWrap}>
                {QUICK_BIRTHDAYS.map((d) => (
                  <TouchableOpacity
                    key={d}
                    style={[
                      styles.chip,
                      draftBirthday === d && { backgroundColor: accent.tint, borderColor: accent.primary },
                    ]}
                    onPress={() => {
                      onChangeBirthday(d);
                      onClose();
                    }}
                  >
                    <Text style={[styles.chipText, draftBirthday === d && { color: accent.primary }]}>
                      {d}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <TouchableOpacity
                style={[styles.primaryBtn, { backgroundColor: accent.primary }]}
                onPress={onClose}
              >
                <Text style={styles.primaryBtnText}>Apply Date</Text>
              </TouchableOpacity>
            </>
          )}

          {activePicker === 'gender' && (
            <>
              <Text style={styles.title}>Select Gender</Text>
              {GENDERS.map((g) => {
                const selected = draftGender === g;
                return (
                  <TouchableOpacity
                    key={g}
                    style={[
                      styles.optionRow,
                      selected && { backgroundColor: accent.tint, borderColor: accent.soft },
                    ]}
                    onPress={() => {
                      onChangeGender(g);
                      onClose();
                    }}
                  >
                    <Text style={[styles.optionText, selected && { color: accent.deep }]}>{g}</Text>
                    {selected && <Ionicons name="checkmark-circle" size={20} color={accent.primary} />}
                  </TouchableOpacity>
                );
              })}
            </>
          )}

          {activePicker === 'location' && (
            <>
              <Text style={styles.title}>Location & Timezone</Text>
              <ScrollView style={styles.scrollList}>
                {LOCATIONS.map((loc) => {
                  const selected = draftLocation === loc;
                  return (
                    <TouchableOpacity
                      key={loc}
                      style={[
                        styles.optionRow,
                        selected && { backgroundColor: accent.tint, borderColor: accent.soft },
                      ]}
                      onPress={() => {
                        onChangeLocation(loc);
                        onClose();
                      }}
                    >
                      <Text style={[styles.optionText, selected && { color: accent.deep }]}>{loc}</Text>
                      {selected && <Ionicons name="checkmark-circle" size={20} color={accent.primary} />}
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </>
          )}

          {activePicker === 'photo' && (
            <>
              <Text style={styles.title}>Profile Avatar</Text>
              <Text style={styles.helperText}>
                Avatar syncs with your local account profile. Custom gallery upload will connect when cloud storage is enabled.
              </Text>
              <TouchableOpacity
                style={[styles.primaryBtn, { backgroundColor: accent.primary }]}
                onPress={onClose}
              >
                <Text style={styles.primaryBtnText}>Close</Text>
              </TouchableOpacity>
            </>
          )}
          </TouchableOpacity>
        </Animated.View>
      </TouchableOpacity>
    </Modal>
  );
});

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(15,23,42,0.45)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 30,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E2E8F0',
    alignSelf: 'center',
    marginBottom: 16,
  },
  title: { fontSize: 18, fontWeight: '700', color: '#0F172A', marginBottom: 14 },
  subLabel: { fontSize: 12.5, fontWeight: '600', color: '#64748B', marginBottom: 8 },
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
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
    backgroundColor: '#F3F4F8',
    borderWidth: 1,
    borderColor: '#E6E9F4',
  },
  chipText: { fontSize: 13, fontWeight: '600', color: '#475569' },
  scrollList: { maxHeight: 280 },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: '#F6F7FB',
    borderWidth: 1,
    borderColor: 'transparent',
    marginBottom: 8,
  },
  optionText: { fontSize: 15, fontWeight: '600', color: '#1E293B' },
  helperText: { fontSize: 14, lineHeight: 20, color: '#64748B', marginBottom: 16 },
  primaryBtn: { borderRadius: 16, paddingVertical: 14, alignItems: 'center' },
  primaryBtnText: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
});
