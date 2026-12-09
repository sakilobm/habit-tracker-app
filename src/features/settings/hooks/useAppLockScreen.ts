import { useCallback, useState } from 'react';
import * as Haptics from 'expo-haptics';
import { useSettingsStore } from '../stores/settingsStore';

/**
 * Headless Hook: App Lock Screen
 * Controls Biometrics lock and 4-digit App PIN setup & toggle states.
 */
export function useAppLockScreen() {
  const accentColor = useSettingsStore((s) => s.accentColor);
  const biometricsEnabled = useSettingsStore((s) => s.biometricsEnabled);
  const appPinEnabled = useSettingsStore((s) => s.appPinEnabled);
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);

  const [pinModalVisible, setPinModalVisible] = useState(false);
  const [pinDraft, setPinDraft] = useState('');

  const buzz = useCallback(() => {
    if (hapticsEnabled) void Haptics.selectionAsync();
  }, [hapticsEnabled]);

  const toggleBiometrics = useCallback(
    (nextVal: boolean) => {
      buzz();
      const s = useSettingsStore.getState();
      s.updateSettingsMany({
        biometricsEnabled: nextVal,
        appLockEnabled: nextVal || s.appPinEnabled,
      });
    },
    [buzz]
  );

  const toggleAppPin = useCallback(
    (nextVal: boolean) => {
      buzz();
      const s = useSettingsStore.getState();
      if (nextVal) {
        setPinDraft('');
        setPinModalVisible(true);
      } else {
        s.updateSettingsMany({
          appPinEnabled: false,
          appPinCode: '',
          appLockEnabled: s.biometricsEnabled,
        });
      }
    },
    [buzz]
  );

  const appendPinDigit = useCallback(
    (digit: string) => {
      buzz();
      setPinDraft((prev) => {
        if (prev.length >= 4) return prev;
        const next = prev + digit;
        if (next.length === 4) {
          setTimeout(() => {
            const s = useSettingsStore.getState();
            s.updateSettingsMany({
              appPinEnabled: true,
              appPinCode: next,
              appLockEnabled: true,
            });
            if (s.hapticsEnabled) {
              void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            }
            setPinModalVisible(false);
            setPinDraft('');
          }, 140);
        }
        return next;
      });
    },
    [buzz]
  );

  const backspacePin = useCallback(() => {
    buzz();
    setPinDraft((prev) => prev.slice(0, -1));
  }, [buzz]);

  const closePinModal = useCallback(() => {
    setPinModalVisible(false);
    setPinDraft('');
  }, []);

  return {
    accentColor,
    biometricsEnabled,
    appPinEnabled,
    pinModalVisible,
    pinDraft,
    toggleBiometrics,
    toggleAppPin,
    appendPinDigit,
    backspacePin,
    closePinModal,
  };
}
