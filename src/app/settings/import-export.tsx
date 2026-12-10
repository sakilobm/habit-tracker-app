import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { Text } from '../../components/common/ThemedText';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SettingsHeader } from '../../components/settings/SettingsHeader';
import {
  ExportDataCard,
  ImportDataCard,
  JsonImportModal,
  YourDataCard,
} from '../../components/settings/ImportExportAndLockWidgets';
import { useImportExportScreen } from '../../features/settings/hooks/useImportExportScreen';

/**
 * Declarative Import & Export Data View Shell (< 150 lines)
 */
export default function ImportExportScreen() {
  const insets = useSafeAreaInsets();
  const {
    accentColor,
    fileFormat,
    selectFormat,
    openYourData,
    importVisible,
    openImportModal,
    closeImportModal,
    importJsonText,
    setImportJsonText,
    statusMessage,
    handleExportData,
    handleRestoreFromJson,
  } = useImportExportScreen();

  return (
    <View style={styles.container}>
      <SettingsHeader title="Import & Export Data" />

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 20) + 28 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <YourDataCard accentColor={accentColor} onPress={openYourData} />

        <ExportDataCard
          fileFormat={fileFormat}
          accentColor={accentColor}
          onSelectFormat={selectFormat}
          onExport={handleExportData}
        />

        <ImportDataCard accentColor={accentColor} onPressChoose={openImportModal} />

        {statusMessage && <Text style={styles.statusTxt}>{statusMessage}</Text>}
      </ScrollView>

      <JsonImportModal
        visible={importVisible}
        jsonText={importJsonText}
        accentColor={accentColor}
        onChangeText={setImportJsonText}
        onRestore={handleRestoreFromJson}
        onClose={closeImportModal}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F7FB' },
  scrollContent: { padding: 16, gap: 16 },
  statusTxt: {
    fontSize: 13.5,
    fontWeight: '500',
    color: '#475569',
    textAlign: 'center',
    marginTop: 4,
  },
});
