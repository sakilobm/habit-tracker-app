import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SettingsHeader } from '../../components/settings/SettingsHeader';
import {
  AboutFeatureGridAndConnect,
  AboutInfoModal,
} from '../../components/settings/HelpAboutFeedbackWidgets';
import { useAboutScreen } from '../../features/settings/hooks/useAboutScreen';

/**
 * Declarative About View Shell (< 150 lines)
 */
export default function AboutScreen() {
  const insets = useSafeAreaInsets();
  const {
    accentColor,
    activeSheet,
    shareWithFriends,
    openSendFeedback,
    openInfoSheet,
    closeInfoSheet,
  } = useAboutScreen();

  return (
    <View style={styles.container}>
      <SettingsHeader title="About" />

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 20) + 28 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <AboutFeatureGridAndConnect
          accentColor={accentColor}
          onRate={() => openInfoSheet('rate')}
          onShare={shareWithFriends}
          onFeedback={openSendFeedback}
          onLicenses={() => openInfoSheet('licenses')}
          onOpenLinkSheet={openInfoSheet}
        />
      </ScrollView>

      <AboutInfoModal
        activeSheet={activeSheet}
        accentColor={accentColor}
        onClose={closeInfoSheet}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F7FB' },
  scrollContent: { padding: 16 },
});
