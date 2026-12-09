import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SettingsHeader } from '../../components/settings/SettingsHeader';
import {
  AppLockCard,
  PinSetupModal,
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
    pinModalVisible,
    pinDraft,
    toggleBiometrics,
    toggleAppPin,
    appendPinDigit,
    backspacePin,
    closePinModal,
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
      </ScrollView>

      <PinSetupModal
        visible={pinModalVisible}
        pinDraft={pinDraft}
        accentColor={accentColor}
        onDigit={appendPinDigit}
        onBackspace={backspacePin}
        onClose={closePinModal}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F7FB' },
  scrollContent: { padding: 16 },
});
