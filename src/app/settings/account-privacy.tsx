import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SettingsHeader } from '../../components/settings/SettingsHeader';
import {
  AccountPrivacyContent,
  DeleteAccountConfirmModal,
} from '../../components/settings/PasswordAndPrivacyWidgets';
import { useAccountPrivacyScreen } from '../../features/settings/hooks/useAccountPrivacyScreen';

/**
 * Declarative Account Privacy View Shell (< 150 lines)
 */
export default function AccountPrivacyScreen() {
  const insets = useSafeAreaInsets();
  const {
    accentColor,
    shareUsageAnalytics,
    sendCrashReports,
    deleteModalVisible,
    deletionRequested,
    toggleUsageAnalytics,
    toggleCrashReports,
    openDeleteModal,
    closeDeleteModal,
    confirmDeleteRequest,
  } = useAccountPrivacyScreen();

  return (
    <View style={styles.container}>
      <SettingsHeader title="Account Privacy" />

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 20) + 28 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <AccountPrivacyContent
          shareUsageAnalytics={shareUsageAnalytics}
          sendCrashReports={sendCrashReports}
          deletionRequested={deletionRequested}
          accentColor={accentColor}
          onToggleUsage={toggleUsageAnalytics}
          onToggleCrash={toggleCrashReports}
          onPressDelete={openDeleteModal}
        />
      </ScrollView>

      <DeleteAccountConfirmModal
        visible={deleteModalVisible}
        onConfirm={confirmDeleteRequest}
        onCancel={closeDeleteModal}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F7FB' },
  scrollContent: { padding: 16 },
});
