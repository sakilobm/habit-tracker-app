import { useCallback, useMemo, useState } from 'react';
import * as Haptics from 'expo-haptics';
import { useSettingsStore } from '../stores/settingsStore';

/**
 * Headless Hook: Set Password Screen
 * Validates 8+ char length and alphanumeric mix with show/hide visibility controls.
 */
export function useSetPasswordScreen() {
  const accentColor = useSettingsStore((s) => s.accentColor);
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);
  const passwordLinked = useSettingsStore((s) => s.passwordLinked);

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const hasMinLength = password.length >= 8;
  const hasLetterAndNumber = useMemo(
    () => /[A-Za-z]/.test(password) && /[0-9]/.test(password),
    [password]
  );
  const passwordsMatch = password.length > 0 && password === confirmPassword;
  const canSubmit = hasMinLength && hasLetterAndNumber && passwordsMatch;

  const toggleShowPassword = useCallback(() => {
    if (hapticsEnabled) void Haptics.selectionAsync();
    setShowPassword((prev) => !prev);
  }, [hapticsEnabled]);

  const toggleShowConfirm = useCallback(() => {
    if (hapticsEnabled) void Haptics.selectionAsync();
    setShowConfirm((prev) => !prev);
  }, [hapticsEnabled]);

  const submitWithGoogle = useCallback(() => {
    if (!hasMinLength || !hasLetterAndNumber) {
      setStatusMsg({ ok: false, text: 'Please meet both password requirements first.' });
      return;
    }
    if (!passwordsMatch) {
      setStatusMsg({ ok: false, text: 'Passwords do not match.' });
      return;
    }
    if (hapticsEnabled) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    useSettingsStore.getState().updateSetting('passwordLinked', true);
    setPassword('');
    setConfirmPassword('');
    setStatusMsg({ ok: true, text: 'Password credential linked with your Google account.' });
  }, [hasMinLength, hasLetterAndNumber, passwordsMatch, hapticsEnabled]);

  return {
    accentColor,
    passwordLinked,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    showPassword,
    showConfirm,
    toggleShowPassword,
    toggleShowConfirm,
    hasMinLength,
    hasLetterAndNumber,
    canSubmit,
    statusMsg,
    submitWithGoogle,
  };
}
