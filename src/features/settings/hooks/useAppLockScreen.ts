import { useCallback, useState } from 'react';
import * as Haptics from 'expo-haptics';
import { useSettingsStore } from '../stores/settingsStore';

export type AppLockModalMode =
  | null
  | 'create_pin'
  | 'verify_pin_to_disable_pin'
  | 'verify_pin_to_disable_bio'
  | 'auth_required_bio';

/**
 * Headless Hook: App Lock Screen
 * Enforces Authentication Required & Use PIN fallback cleanly when toggling Biometrics or App PIN.
 */
export function useAppLockScreen() {
  const accentColor = useSettingsStore((s) => s.accentColor);
  const biometricsEnabled = useSettingsStore((s) => s.biometricsEnabled);
  const appPinEnabled = useSettingsStore((s) => s.appPinEnabled);
  const appPinCode = useSettingsStore((s) => s.appPinCode);
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);

  const [modalMode, setModalMode] = useState<AppLockModalMode>(null);
  const [pinDraft, setPinDraft] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [noticeText, setNoticeText] = useState<string | null>(null);

  const buzz = useCallback(() => {
    if (hapticsEnabled) void Haptics.selectionAsync();
  }, [hapticsEnabled]);

  const toggleBiometrics = useCallback(
    (nextVal: boolean) => {
      buzz();
      const s = useSettingsStore.getState();
      if (nextVal) {
        s.updateSettingsMany({
          biometricsEnabled: true,
          appLockEnabled: true,
        });
        setNoticeText(null);
      } else {
        setPinDraft('');
        setPinError(null);
        // If PIN is already enabled, user can authenticate via biometrics check OR switch to Use PIN
        setModalMode('auth_required_bio');
      }
    },
    [buzz]
  );

  const toggleAppPin = useCallback(
    (nextVal: boolean) => {
      buzz();
      setPinDraft('');
      setPinError(null);
      if (nextVal) {
        setModalMode('create_pin');
      } else {
        setModalMode('verify_pin_to_disable_pin');
      }
    },
    [buzz]
  );

  const confirmBiometricVerification = useCallback(() => {
    if (hapticsEnabled) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const s = useSettingsStore.getState();
    s.updateSettingsMany({
      biometricsEnabled: false,
      appLockEnabled: s.appPinEnabled,
    });
    setModalMode(null);
    setNoticeText(
      s.appPinEnabled
        ? 'Biometrics turned off — Use PIN is active for unlocking.'
        : 'Biometrics authentication turned off.'
    );
  }, [hapticsEnabled]);

  const switchToUsePinForDisable = useCallback(() => {
    buzz();
    setPinDraft('');
    setPinError(null);
    setModalMode('verify_pin_to_disable_bio');
  }, [buzz]);

  const appendPinDigit = useCallback(
    (digit: string) => {
      buzz();
      setPinError(null);
      setPinDraft((prev) => {
        if (prev.length >= 4) return prev;
        const next = prev + digit;
        if (next.length === 4) {
          setTimeout(() => {
            const s = useSettingsStore.getState();
            if (modalMode === 'create_pin') {
              s.updateSettingsMany({
                appPinEnabled: true,
                appPinCode: next,
                appLockEnabled: true,
              });
              if (s.hapticsEnabled) {
                void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              }
              setModalMode(null);
              setPinDraft('');
              setNoticeText(null);
            } else if (modalMode === 'verify_pin_to_disable_pin') {
              if (next === appPinCode || !appPinCode) {
                s.updateSettingsMany({
                  appPinEnabled: false,
                  appPinCode: '',
                  appLockEnabled: s.biometricsEnabled,
                });
                if (s.hapticsEnabled) {
                  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                }
                setModalMode(null);
                setPinDraft('');
                setNoticeText(
                  s.biometricsEnabled
                    ? 'App PIN disabled — Biometrics remains required.'
                    : 'App PIN disabled.'
                );
              } else {
                if (s.hapticsEnabled) {
                  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
                }
                setPinError('Incorrect PIN. Try again.');
                setPinDraft('');
              }
            } else if (modalMode === 'verify_pin_to_disable_bio') {
              if (next === appPinCode || !appPinCode) {
                s.updateSettingsMany({
                  biometricsEnabled: false,
                  appLockEnabled: true,
                });
                if (s.hapticsEnabled) {
                  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                }
                setModalMode(null);
                setPinDraft('');
                setNoticeText('Biometrics turned off — Use PIN is now required.');
              } else {
                if (s.hapticsEnabled) {
                  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
                }
                setPinError('Incorrect PIN. Try again.');
                setPinDraft('');
              }
            }
          }, 120);
        }
        return next;
      });
    },
    [buzz, modalMode, appPinCode]
  );

  const backspacePin = useCallback(() => {
    buzz();
    setPinDraft((prev) => prev.slice(0, -1));
  }, [buzz]);

  const closeModal = useCallback(() => {
    setModalMode(null);
    setPinDraft('');
    setPinError(null);
  }, []);

  return {
    accentColor,
    biometricsEnabled,
    appPinEnabled,
    modalMode,
    pinDraft,
    pinError,
    noticeText,
    toggleBiometrics,
    toggleAppPin,
    confirmBiometricVerification,
    switchToUsePinForDisable,
    appendPinDigit,
    backspacePin,
    closeModal,
  };
}
