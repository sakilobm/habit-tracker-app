import { useState, useCallback, useEffect } from 'react';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useSettingsStore } from '../stores/settingsStore';

export type EditProfilePickerType = null | 'name' | 'birthday' | 'gender' | 'location' | 'photo';

/**
 * Headless Hook: Edit Profile Screen
 * Manages draft form fields, picker modals, persistence into SQLite/Zustand, and haptics.
 */
export function useEditProfile() {
  const router = useRouter();
  const fullName = useSettingsStore((s) => s.fullName);
  const email = useSettingsStore((s) => s.email);
  const birthday = useSettingsStore((s) => s.birthday);
  const gender = useSettingsStore((s) => s.gender);
  const location = useSettingsStore((s) => s.location);
  const photoUri = useSettingsStore((s) => s.photoUri);
  const accentColor = useSettingsStore((s) => s.accentColor);
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);
  const updateProfile = useSettingsStore((s) => s.updateProfile);

  const [draftName, setDraftName] = useState(fullName);
  const [draftBirthday, setDraftBirthday] = useState(birthday);
  const [draftGender, setDraftGender] = useState(gender);
  const [draftLocation, setDraftLocation] = useState(location);
  const [draftPhotoUri, setDraftPhotoUri] = useState(photoUri);
  const [activePicker, setActivePicker] = useState<EditProfilePickerType>(null);

  useEffect(() => {
    setDraftName(fullName);
    setDraftBirthday(birthday);
    setDraftGender(gender);
    setDraftLocation(location);
    setDraftPhotoUri(photoUri);
  }, [fullName, birthday, gender, location, photoUri]);

  const openPicker = useCallback(
    (picker: EditProfilePickerType) => {
      if (hapticsEnabled) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setActivePicker(picker);
    },
    [hapticsEnabled]
  );

  const closePicker = useCallback(() => {
    setActivePicker(null);
  }, []);

  const handleSaveChanges = useCallback(() => {
    if (hapticsEnabled) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    updateProfile({
      fullName: draftName.trim() || fullName,
      birthday: draftBirthday,
      gender: draftGender,
      location: draftLocation,
      photoUri: draftPhotoUri,
    });
    router.back();
  }, [hapticsEnabled, updateProfile, draftName, fullName, draftBirthday, draftGender, draftLocation, draftPhotoUri, router]);

  return {
    email,
    accentColor,
    draftName,
    draftBirthday,
    draftGender,
    draftLocation,
    draftPhotoUri,
    activePicker,
    setDraftName,
    setDraftBirthday,
    setDraftGender,
    setDraftLocation,
    setDraftPhotoUri,
    openPicker,
    closePicker,
    handleSaveChanges,
  };
}
