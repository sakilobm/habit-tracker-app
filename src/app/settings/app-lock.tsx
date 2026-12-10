import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { Text } from '../../components/common/ThemedText';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SettingsHeader } from '../../components/settings/SettingsHeader';
import {
  AppLockActionSheet,
  AppLockCard,
} from '../../components/settings/ImportExportAndLockWidgets';
import { useAppLockScreen } from '../../features/settings/hooks/useAppLockScreen';

/**
 * Declarative App Lock View Shell (< 150 lines)
 */
export default function AppLockScreen() {
  const insets = useSafeAreaInsets();
  const {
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
  } = useAppLockScreen();

  return (
    <View style={styles.container}>
      <SettingsHeader title="App Lock" />

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 20) + 28 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <AppLockCard
          biometricsEnabled={biometricsEnabled}
          appPinEnabled={appPinEnabled}
          accentColor={accentColor}
          onToggleBiometrics={toggleBiometrics}
          onTogglePin={toggleAppPin}
        />

        {noticeText && (
          <View style={styles.noticePill}>
            <Text style={styles.noticeTxt}>{noticeText}</Text>
          </View>
        )}
      </ScrollView>

      <AppLockActionSheet
        modalMode={modalMode}
        pinDraft={pinDraft}
        pinError={pinError}
        appPinEnabled={appPinEnabled}
        accentColor={accentColor}
        onDigit={appendPinDigit}
        onBackspace={backspacePin}
        onConfirmBiometric={confirmBiometricVerification}
        onUsePinFallback={switchToUsePinForDisable}
        onClose={closeModal}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F7FB' },
  scrollContent: { padding: 16, gap: 14 },
  noticePill: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#ECEFF6',
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  noticeTxt: {
    fontSize: 13.5,
    color: '#475569',
    textAlign: 'center',
  },
});
