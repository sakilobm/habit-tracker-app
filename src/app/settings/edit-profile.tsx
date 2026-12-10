import React, { useMemo } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Text } from '../../components/common/ThemedText';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SettingsHeader } from '../../components/settings/SettingsHeader';
import { SettingsControlCard, PreferenceRowItem } from '../../components/settings/SettingsControlCard';
import { EditProfilePickers } from '../../components/settings/EditProfilePickers';
import { useEditProfile } from '../../features/settings/hooks/useEditProfile';
import { ACCENT_PALETTES } from '../../features/settings/stores/settingsStore';

/**
 * Declarative Edit Profile View Shell (< 150 lines)
 * Matches Reference Screenshot 1: Avatar with Change photo link, 5 form rows & Save changes CTA.
 */
export default function EditProfileScreen() {
  const insets = useSafeAreaInsets();
  const {
    email,
    accentColor,
    draftName,
    draftBirthday,
    draftGender,
    draftLocation,
    activePicker,
    setDraftName,
    setDraftBirthday,
    setDraftGender,
    setDraftLocation,
    openPicker,
    closePicker,
    handleSaveChanges,
  } = useEditProfile();

  const accent = ACCENT_PALETTES[accentColor];

  const profileRows = useMemo<PreferenceRowItem[]>(
    () => [
      { id: 'name', icon: 'person-outline', title: 'Full Name', subtitle: draftName, rightAccessory: 'pencil', tintIconPill: true, onPress: () => openPicker('name') },
      { id: 'email', icon: 'mail-outline', title: 'Email', subtitle: email, rightAccessory: 'lock', tintIconPill: true },
      { id: 'bday', icon: 'gift-outline', title: 'Birthday', subtitle: draftBirthday || 'Select date of birth', rightAccessory: 'chevron', tintIconPill: true, onPress: () => openPicker('birthday') },
      { id: 'gender', icon: 'male-female-outline', title: 'Gender', subtitle: draftGender, rightAccessory: 'chevron', tintIconPill: true, onPress: () => openPicker('gender') },
      { id: 'loc', icon: 'location-outline', title: 'Location', subtitle: draftLocation, rightAccessory: 'chevron', tintIconPill: true, onPress: () => openPicker('location') },
    ],
    [draftName, email, draftBirthday, draftGender, draftLocation, openPicker]
  );

  return (
    <View style={styles.container}>
      <SettingsHeader title="Edit Profile" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.avatarSection}>
          <TouchableOpacity style={styles.avatarCircleWrap} onPress={() => openPicker('photo')} activeOpacity={0.85}>
            <View style={[styles.avatarCircle, { backgroundColor: accent.deep }]}>
              <Ionicons name="person" size={44} color="#FFFFFF" />
            </View>
            <View style={styles.pencilBadge}>
              <Ionicons name="pencil-outline" size={14} color="#1E293B" />
            </View>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => openPicker('photo')} activeOpacity={0.7}>
            <Text style={styles.changePhotoText}>Change photo</Text>
          </TouchableOpacity>
        </View>

        <SettingsControlCard items={profileRows} />
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 18) }]}>
        <TouchableOpacity
          style={[styles.saveBtn, { backgroundColor: accent.primary }]}
          onPress={handleSaveChanges}
          activeOpacity={0.85}
        >
          <Text style={styles.saveBtnText}>Save changes</Text>
        </TouchableOpacity>
      </View>

      <EditProfilePickers
        activePicker={activePicker}
        draftName={draftName}
        draftBirthday={draftBirthday}
        draftGender={draftGender}
        draftLocation={draftLocation}
        onChangeName={setDraftName}
        onChangeBirthday={setDraftBirthday}
        onChangeGender={setDraftGender}
        onChangeLocation={setDraftLocation}
        onClose={closePicker}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F7FB' },
  scrollContent: { paddingBottom: 32 },
  avatarSection: { alignItems: 'center', paddingTop: 24, paddingBottom: 6 },
  avatarCircleWrap: { position: 'relative', marginBottom: 12 },
  avatarCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pencilBadge: {
    position: 'absolute',
    bottom: 0,
    right: -2,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EEF1F7',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  changePhotoText: { fontSize: 13.5, fontWeight: '500', color: '#475569' },
  footer: { paddingHorizontal: 16, paddingTop: 10, backgroundColor: '#F6F7FB' },
  saveBtn: { height: 52, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  saveBtnText: { fontSize: 15.5, fontWeight: '600', color: '#FFFFFF' },
});
