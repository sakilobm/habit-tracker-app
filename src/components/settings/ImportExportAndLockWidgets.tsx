import React, { useEffect } from 'react';
import {
  View,
  StyleSheet,
  Pressable,
  Switch,
  Modal,
} from 'react-native';
import { Text, TextInput } from '../common/ThemedText';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { APP_INFO } from '../../constants/appConfig';
import { ACCENT_PALETTES, AccentColorKey } from '../../features/settings/stores/settingsStore';
import { ExportFormatType } from '../../features/settings/hooks/useImportExportScreen';
import { AppLockModalMode } from '../../features/settings/hooks/useAppLockScreen';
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
          <Text style={styles.formatDesc}>{`Full backup you can restore in ${APP_INFO.name}`}</Text>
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

      {isCsv && (
        <View style={styles.csvWarningBox}>
          <Ionicons name="warning-outline" size={18} color="#B45309" />
          <Text style={styles.csvWarningTxt}>
            {`CSV cannot be imported back into ${APP_INFO.name}. Choose JSON for a restorable backup.`}
          </Text>
        </View>
      )}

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
          <Text style={styles.cardSub}>{`Restore a ${APP_INFO.name} JSON backup.`}</Text>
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
          <Text style={styles.sheetSub}>{`Paste exported ${APP_INFO.name} JSON backup below.`}</Text>
          <TextInput
            style={styles.jsonInput}
            value={jsonText}
            onChangeText={onChangeText}
            placeholder={`{"app":"${APP_INFO.name}","habits":[...]}`}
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

export const AppLockActionSheet: React.FC<{
  modalMode: AppLockModalMode;
  pinDraft: string;
  pinError: string | null;
  appPinEnabled: boolean;
  accentColor: AccentColorKey;
  onDigit: (d: string) => void;
  onBackspace: () => void;
  onConfirmBiometric: () => void;
  onUsePinFallback: () => void;
  onClose: () => void;
}> = React.memo(({
  modalMode,
  pinDraft,
  pinError,
  appPinEnabled,
  accentColor,
  onDigit,
  onBackspace,
  onConfirmBiometric,
  onUsePinFallback,
  onClose,
}) => {
  const accent = ACCENT_PALETTES[accentColor];
  const sheetY = useSharedValue(64);
  const sheetOpacity = useSharedValue(0);

  useEffect(() => {
    if (modalMode) {
      sheetY.value = 64;
      sheetOpacity.value = 0;
      sheetY.value = withSpring(0, { damping: 24, stiffness: 320, mass: 0.72 });
      sheetOpacity.value = withTiming(1, { duration: 140 });
    }
  }, [modalMode, sheetY, sheetOpacity]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: sheetOpacity.value,
    transform: [{ translateY: sheetY.value }],
  }));

  if (!modalMode) return null;

  const isBioAuth = modalMode === 'auth_required_bio';
  const titleText =
    modalMode === 'create_pin'
      ? 'Create a 4-digit PIN'
      : modalMode === 'verify_pin_to_disable_pin'
        ? 'Enter PIN to turn off'
        : 'Authentication required';

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalRoot}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <Animated.View style={[styles.pinSheet, animStyle]}>
          <View style={styles.handle} />
          <Text style={styles.pinSheetTitle}>{titleText}</Text>

          {isBioAuth ? (
            <View style={styles.bioAuthBody}>
              <View style={[styles.bioRing, { backgroundColor: accent.tint }]}>
                <Ionicons name="finger-print" size={34} color={accent.primary} />
              </View>
              <Text style={styles.bioSub}>
                Authenticate to disable Biometrics lock on this device.
              </Text>
              <Pressable
                onPress={onConfirmBiometric}
                style={({ pressed }) => [
                  styles.primaryBtn,
                  { width: '100%', backgroundColor: accent.primary, marginTop: 8 },
                  pressed && { opacity: 0.9 },
                ]}
              >
                <Ionicons name="shield-checkmark-outline" size={18} color="#FFFFFF" />
                <Text style={styles.primaryBtnTxt}>Authenticate</Text>
              </Pressable>
              {appPinEnabled && (
                <Pressable onPress={onUsePinFallback} style={styles.usePinBtn}>
                  <Text style={[styles.usePinTxt, { color: accent.primary }]}>Use PIN</Text>
                </Pressable>
              )}
              <Pressable onPress={onClose} style={styles.cancelBottomBtn}>
                <Text style={styles.cancelBottomTxt}>Cancel</Text>
              </Pressable>
            </View>
          ) : (
            <>
              {modalMode === 'verify_pin_to_disable_bio' && (
                <Text style={styles.pinSubHint}>Use PIN to verify and turn off Biometrics</Text>
              )}

              <View style={styles.pinDotsRow}>
                {[0, 1, 2, 3].map((i) => {
                  const filled = i < pinDraft.length;
                  const activeSlot = i === pinDraft.length;
                  return (
                    <View
                      key={i}
                      style={[
                        styles.pinDot,
                        activeSlot && { borderColor: accent.primary },
                        filled && { backgroundColor: accent.primary, borderColor: accent.primary },
                      ]}
                    />
                  );
                })}
              </View>

              {pinError && <Text style={styles.pinErrorTxt}>{pinError}</Text>}

              <View style={styles.keypadGrid}>
                {keys.map((k, idx) => {
                  if (k === '') return <View key={`empty_${idx}`} style={styles.keyCell} />;
                  if (k === 'del') {
                    return (
                      <Pressable key="del" onPress={onBackspace} style={styles.keyCell}>
                        <Ionicons name="backspace-outline" size={23} color="#334155" />
                      </Pressable>
                    );
                  }
                  return (
                    <Pressable
                      key={k}
                      onPress={() => onDigit(k)}
                      style={({ pressed }) => [
                        styles.keyCell,
                        pressed && { opacity: 0.55, transform: [{ scale: 0.94 }] },
                      ]}
                    >
                      <Text style={styles.keyTxt}>{k}</Text>
                    </Pressable>
                  );
                })}
              </View>

              <Pressable onPress={onClose} style={styles.cancelBottomBtn}>
                <Text style={styles.cancelBottomTxt}>Cancel</Text>
              </Pressable>
            </>
          )}
        </Animated.View>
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
  cardTitle: { fontSize: 16, fontWeight: '600', color: '#0F172A' },
  cardSub: { fontSize: 13, color: '#64748B', marginTop: 2 },
  formatLabel: { fontSize: 14, fontWeight: '600', color: '#0F172A', marginTop: 18, marginBottom: 10 },
  formatRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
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
    justifyContent: 'center',
    alignItems: 'center',
  },
  formatTitle: { fontSize: 15, fontWeight: '600', color: '#0F172A', marginBottom: 4 },
  formatDesc: { fontSize: 12.5, color: '#64748B', lineHeight: 17 },
  csvWarningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#F7E7DA',
    borderWidth: 1,
    borderColor: '#E7C8AF',
    borderRadius: 14,
    paddingHorizontal: 13,
    paddingVertical: 11,
    marginBottom: 14,
  },
  csvWarningTxt: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: '#1E293B',
  },
  primaryBtn: {
    height: 48,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBtnTxt: { fontSize: 15.5, fontWeight: '600', color: '#FFFFFF' },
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
  lockRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  lockSquircle: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#F3F4F8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  hairline: { height: 1, backgroundColor: '#F1F4F9' },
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
  pinSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 24,
    paddingTop: 10,
    paddingBottom: 26,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginBottom: 16,
  },
  sheetTitle: { fontSize: 17, fontWeight: '700', color: '#0F172A' },
  sheetSub: { fontSize: 13, color: '#64748B', marginTop: 2, marginBottom: 14 },
  pinSheetTitle: {
    fontSize: 19,
    fontWeight: '600',
    color: '#0F172A',
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 6,
  },
  pinSubHint: {
    fontSize: 13.5,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 4,
  },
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
    gap: 14,
    marginVertical: 20,
  },
  pinDot: {
    width: 13,
    height: 13,
    borderRadius: 6.5,
    borderWidth: 1.6,
    borderColor: '#475569',
    backgroundColor: 'transparent',
  },
  pinErrorTxt: {
    fontSize: 13,
    color: '#DC2626',
    textAlign: 'center',
    marginBottom: 8,
  },
  keypadGrid: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 },
  keyCell: {
    width: '33.33%',
    height: 62,
    justifyContent: 'center',
    alignItems: 'center',
  },
  keyTxt: { fontSize: 22, fontWeight: '400', color: '#0F172A' },
  cancelBottomBtn: {
    marginTop: 14,
    paddingVertical: 10,
    alignItems: 'center',
  },
  cancelBottomTxt: {
    fontSize: 15.5,
    fontWeight: '500',
    color: '#475569',
  },
  bioAuthBody: {
    alignItems: 'center',
    paddingTop: 14,
    gap: 12,
  },
  bioRing: {
    width: 68,
    height: 68,
    borderRadius: 34,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bioSub: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 20,
  },
  usePinBtn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  usePinTxt: {
    fontSize: 15,
    fontWeight: '600',
  },
});
