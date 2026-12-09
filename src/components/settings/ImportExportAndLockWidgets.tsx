import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Switch,
  Modal,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ACCENT_PALETTES, AccentColorKey } from '../../features/settings/stores/settingsStore';
import { ExportFormatType } from '../../features/settings/hooks/useImportExportScreen';
import { CardPatternBackdrop } from '../home/CardPatternBackdrop';

export const YourDataCard: React.FC<{
  accentColor: AccentColorKey;
  onPress: () => void;
}> = React.memo(({ accentColor, onPress }) => {
  const accent = ACCENT_PALETTES[accentColor];
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.88 }]}
    >
      <CardPatternBackdrop />
      <View style={styles.headerRow}>
        <View style={[styles.squircle, { backgroundColor: accent.tint }]}>
          <Ionicons name="server-outline" size={20} color={accent.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.cardTitle}>Your data</Text>
          <Text style={styles.cardSub}>Inspect the on-device database</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
      </View>
    </Pressable>
  );
});

export const ExportDataCard: React.FC<{
  fileFormat: ExportFormatType;
  accentColor: AccentColorKey;
  onSelectFormat: (fmt: ExportFormatType) => void;
  onExport: () => void;
}> = React.memo(({ fileFormat, accentColor, onSelectFormat, onExport }) => {
  const accent = ACCENT_PALETTES[accentColor];
  const isJson = fileFormat === 'json';
  const isCsv = fileFormat === 'csv';

  return (
    <View style={styles.card}>
      <CardPatternBackdrop />
      <View style={styles.headerRow}>
        <View style={[styles.squircle, { backgroundColor: accent.tint }]}>
          <Ionicons name="cloud-download-outline" size={20} color={accent.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.cardTitle}>Export data</Text>
          <Text style={styles.cardSub}>Save a full backup as JSON or CSV.</Text>
        </View>
      </View>

      <Text style={styles.formatLabel}>File format</Text>

      <View style={styles.formatRow}>
        <Pressable
          onPress={() => onSelectFormat('json')}
          style={({ pressed }) => [
            styles.formatBox,
            isJson && { backgroundColor: accent.tint, borderColor: accent.soft },
            pressed && { opacity: 0.85 },
          ]}
        >
          <View style={styles.formatTop}>
            <View style={[styles.formatIconWrap, isJson && { backgroundColor: '#E4E7FE' }]}>
              <Ionicons
                name="code-outline"
                size={18}
                color={isJson ? accent.primary : '#475569'}
              />
            </View>
            <View
              style={[
                styles.radioCircle,
                isJson && { backgroundColor: accent.primary, borderColor: accent.primary },
              ]}
            >
              {isJson && <Ionicons name="checkmark" size={13} color="#FFFFFF" />}
            </View>
          </View>
          <Text style={styles.formatTitle}>JSON</Text>
          <Text style={styles.formatDesc}>Full backup you can restore in Routinr</Text>
        </Pressable>

        <Pressable
          onPress={() => onSelectFormat('csv')}
          style={({ pressed }) => [
            styles.formatBox,
            isCsv && { backgroundColor: accent.tint, borderColor: accent.soft },
            pressed && { opacity: 0.85 },
          ]}
        >
          <View style={styles.formatTop}>
            <View style={[styles.formatIconWrap, isCsv && { backgroundColor: '#E4E7FE' }]}>
              <Ionicons
                name="document-text-outline"
                size={18}
                color={isCsv ? accent.primary : '#475569'}
              />
            </View>
            <View
              style={[
                styles.radioCircle,
                isCsv && { backgroundColor: accent.primary, borderColor: accent.primary },
              ]}
            >
              {isCsv && <Ionicons name="checkmark" size={13} color="#FFFFFF" />}
            </View>
          </View>
          <Text style={styles.formatTitle}>CSV</Text>
          <Text style={styles.formatDesc}>Open and review in a spreadsheet</Text>
        </Pressable>
      </View>

      <Pressable
        onPress={onExport}
        style={({ pressed }) => [
          styles.primaryBtn,
          { backgroundColor: accent.primary },
          pressed && { opacity: 0.9, transform: [{ scale: 0.99 }] },
        ]}
      >
        <Ionicons name="download-outline" size={18} color="#FFFFFF" />
        <Text style={styles.primaryBtnTxt}>Export data</Text>
      </Pressable>
    </View>
  );
});

export const ImportDataCard: React.FC<{
  accentColor: AccentColorKey;
  onPressChoose: () => void;
}> = React.memo(({ accentColor, onPressChoose }) => {
  const accent = ACCENT_PALETTES[accentColor];
  return (
    <View style={styles.card}>
      <CardPatternBackdrop />
      <View style={[styles.headerRow, { marginBottom: 16 }]}>
        <View style={[styles.squircle, { backgroundColor: accent.tint }]}>
          <Ionicons name="folder-open-outline" size={20} color={accent.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.cardTitle}>Import data</Text>
          <Text style={styles.cardSub}>Restore a Routinr JSON backup.</Text>
        </View>
      </View>

      <Pressable
        onPress={onPressChoose}
        style={({ pressed }) => [
          styles.primaryBtn,
          { backgroundColor: accent.primary },
          pressed && { opacity: 0.9, transform: [{ scale: 0.99 }] },
        ]}
      >
        <Ionicons name="cloud-upload-outline" size={18} color="#FFFFFF" />
        <Text style={styles.primaryBtnTxt}>Choose backup file</Text>
      </Pressable>
    </View>
  );
});

export const DatabaseInspectorModal: React.FC<{
  visible: boolean;
  summary: {
    activeHabits: number;
    archivedHabits: number;
    recentLogs: number;
    categories: number;
    challenges: number;
  };
  accentColor: AccentColorKey;
  onClose: () => void;
}> = React.memo(({ visible, summary, accentColor, onClose }) => {
  const accent = ACCENT_PALETTES[accentColor];
  if (!visible) return null;

  const rows = [
    { label: 'Active habits', val: summary.activeHabits },
    { label: 'Archived habits', val: summary.archivedHabits },
    { label: 'Logs (last 365 days)', val: summary.recentLogs },
    { label: 'Saved categories', val: summary.categories },
    { label: 'Challenges', val: summary.challenges },
  ];

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalRoot}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.sheetTitle}>On-device database</Text>
          <Text style={styles.sheetSub}>Live SQLite WAL storage inspection</Text>
          <View style={styles.dbTable}>
            {rows.map((r) => (
              <View key={r.label} style={styles.dbRow}>
                <Text style={styles.dbLabel}>{r.label}</Text>
                <Text style={[styles.dbVal, { color: accent.primary }]}>{r.val}</Text>
              </View>
            ))}
          </View>
          <Pressable
            onPress={onClose}
            style={[styles.primaryBtn, { backgroundColor: accent.primary }]}
          >
            <Text style={styles.primaryBtnTxt}>Close</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
});

export const JsonImportModal: React.FC<{
  visible: boolean;
  jsonText: string;
  accentColor: AccentColorKey;
  onChangeText: (v: string) => void;
  onRestore: () => void;
  onClose: () => void;
}> = React.memo(({ visible, jsonText, accentColor, onChangeText, onRestore, onClose }) => {
  const accent = ACCENT_PALETTES[accentColor];
  if (!visible) return null;

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalRoot}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.sheetTitle}>Restore JSON backup</Text>
          <Text style={styles.sheetSub}>Paste exported Routinr JSON backup below.</Text>
          <TextInput
            style={styles.jsonInput}
            value={jsonText}
            onChangeText={onChangeText}
            placeholder='{"app":"Routinr","habits":[...]}'
            placeholderTextColor="#94A3B8"
            multiline
            textAlignVertical="top"
          />
          <Pressable
            onPress={onRestore}
            style={[styles.primaryBtn, { backgroundColor: accent.primary }]}
          >
            <Text style={styles.primaryBtnTxt}>Restore habits</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
});

export const AppLockCard: React.FC<{
  biometricsEnabled: boolean;
  appPinEnabled: boolean;
  accentColor: AccentColorKey;
  onToggleBiometrics: (v: boolean) => void;
  onTogglePin: (v: boolean) => void;
}> = React.memo(({
  biometricsEnabled,
  appPinEnabled,
  accentColor,
  onToggleBiometrics,
  onTogglePin,
}) => {
  const accent = ACCENT_PALETTES[accentColor];
  return (
    <View style={styles.lockCard}>
      <CardPatternBackdrop />
      <View style={styles.lockRow}>
        <View style={styles.lockSquircle}>
          <Ionicons name="finger-print-outline" size={21} color="#0F172A" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.cardTitle}>Biometrics</Text>
          <Text style={styles.cardSub}>Face ID / Fingerprint</Text>
        </View>
        <Switch
          value={biometricsEnabled}
          onValueChange={onToggleBiometrics}
          trackColor={{ false: '#E2E8F0', true: accent.primary }}
          thumbColor={biometricsEnabled ? '#FFFFFF' : '#334155'}
        />
      </View>

      <View style={styles.hairline} />

      <View style={styles.lockRow}>
        <View style={styles.lockSquircle}>
          <Ionicons name="keypad-outline" size={20} color="#0F172A" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.cardTitle}>App PIN</Text>
          <Text style={styles.cardSub}>Unlock with a 4-digit PIN</Text>
        </View>
        <Switch
          value={appPinEnabled}
          onValueChange={onTogglePin}
          trackColor={{ false: '#E2E8F0', true: accent.primary }}
          thumbColor={appPinEnabled ? '#FFFFFF' : '#334155'}
        />
      </View>
    </View>
  );
});

export const PinSetupModal: React.FC<{
  visible: boolean;
  pinDraft: string;
  accentColor: AccentColorKey;
  onDigit: (d: string) => void;
  onBackspace: () => void;
  onClose: () => void;
}> = React.memo(({ visible, pinDraft, accentColor, onDigit, onBackspace, onClose }) => {
  const accent = ACCENT_PALETTES[accentColor];
  if (!visible) return null;

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalRoot}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.sheetTitle}>Set 4-digit App PIN</Text>
          <Text style={styles.sheetSub}>Enter a 4-digit PIN to lock Routinr.</Text>

          <View style={styles.pinDotsRow}>
            {[0, 1, 2, 3].map((i) => {
              const filled = i < pinDraft.length;
              return (
                <View
                  key={i}
                  style={[
                    styles.pinDot,
                    filled && { backgroundColor: accent.primary, borderColor: accent.primary },
                  ]}
                />
              );
            })}
          </View>

          <View style={styles.keypadGrid}>
            {keys.map((k, idx) => {
              if (k === '') return <View key={`empty_${idx}`} style={styles.keyCell} />;
              if (k === 'del') {
                return (
                  <Pressable key="del" onPress={onBackspace} style={styles.keyCell}>
                    <Ionicons name="backspace-outline" size={22} color="#334155" />
                  </Pressable>
                );
              }
              return (
                <Pressable
                  key={k}
                  onPress={() => onDigit(k)}
                  style={({ pressed }) => [styles.keyCell, pressed && { opacity: 0.6 }]}
                >
                  <Text style={styles.keyTxt}>{k}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ECEFF6',
    borderBottomWidth: 2,
    borderBottomColor: '#E3E8F5',
    padding: 16,
    overflow: 'hidden',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  squircle: {
    width: 44,
    height: 44,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
  },
  cardSub: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
  },
  formatLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
    marginTop: 18,
    marginBottom: 10,
  },
  formatRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  formatBox: {
    flex: 1,
    backgroundColor: '#F1F3F8',
    borderRadius: 16,
    borderWidth: 1.4,
    borderColor: 'transparent',
    padding: 13,
  },
  formatTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  formatIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#E5E8F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.4,
    borderColor: '#E2E8F0',
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
  },
  formatTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 4,
  },
  formatDesc: {
    fontSize: 12.5,
    color: '#64748B',
    lineHeight: 17,
  },
  primaryBtn: {
    height: 48,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBtnTxt: {
    fontSize: 15.5,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  lockCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ECEFF6',
    borderBottomWidth: 2,
    borderBottomColor: '#E3E8F5',
    paddingHorizontal: 14,
    paddingVertical: 6,
    overflow: 'hidden',
  },
  lockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
  },
  lockSquircle: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#F3F4F8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  hairline: {
    height: 1,
    backgroundColor: '#F1F4F9',
  },
  modalRoot: { flex: 1, justifyContent: 'flex-end' },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.42)',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 24,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginBottom: 14,
  },
  sheetTitle: { fontSize: 17, fontWeight: '700', color: '#0F172A' },
  sheetSub: { fontSize: 13, color: '#64748B', marginTop: 2, marginBottom: 14 },
  dbTable: {
    backgroundColor: '#F6F7FB',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginBottom: 16,
  },
  dbRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: '#EAECF4',
  },
  dbLabel: { fontSize: 14, color: '#334155', fontWeight: '500' },
  dbVal: { fontSize: 14, fontWeight: '700' },
  jsonInput: {
    height: 140,
    borderRadius: 16,
    backgroundColor: '#F3F4F8',
    padding: 12,
    fontSize: 13,
    color: '#0F172A',
    marginBottom: 16,
  },
  pinDotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginVertical: 14,
  },
  pinDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    backgroundColor: 'transparent',
  },
  keypadGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  keyCell: {
    width: '33.33%',
    height: 54,
    justifyContent: 'center',
    alignItems: 'center',
  },
  keyTxt: {
    fontSize: 22,
    fontWeight: '600',
    color: '#0F172A',
  },
});
