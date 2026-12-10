import React from 'react';
import {
  View,
  StyleSheet,
  Pressable,
  Switch,
  Modal,
} from 'react-native';
import { Text, TextInput } from '../common/ThemedText';
import { Ionicons } from '@expo/vector-icons';
import { APP_INFO } from '../../constants/appConfig';
import { ACCENT_PALETTES, AccentColorKey } from '../../features/settings/stores/settingsStore';
import { CardPatternBackdrop } from '../home/CardPatternBackdrop';

export const SetPasswordForm: React.FC<{
  password: string;
  confirmPassword: string;
  showPassword: boolean;
  showConfirm: boolean;
  hasMinLength: boolean;
  hasLetterAndNumber: boolean;
  canSubmit: boolean;
  accentColor: AccentColorKey;
  statusMsg: { ok: boolean; text: string } | null;
  onChangePassword: (v: string) => void;
  onChangeConfirm: (v: string) => void;
  onToggleShowPassword: () => void;
  onToggleShowConfirm: () => void;
  onSubmit: () => void;
}> = React.memo(({
  password,
  confirmPassword,
  showPassword,
  showConfirm,
  hasMinLength,
  hasLetterAndNumber,
  canSubmit,
  accentColor,
  statusMsg,
  onChangePassword,
  onChangeConfirm,
  onToggleShowPassword,
  onToggleShowConfirm,
  onSubmit,
}) => {
  const accent = ACCENT_PALETTES[accentColor];

  return (
    <View>
      <Text style={styles.leadCopy}>
        Link an email/password credential to your Google account. Google re-authentication is required.
      </Text>

      <Text style={styles.fieldLabel}>PASSWORD</Text>
      <View style={styles.inputBox}>
        <Ionicons name="lock-closed-outline" size={18} color="#475569" />
        <TextInput
          style={styles.textInput}
          value={password}
          onChangeText={onChangePassword}
          placeholder="Create a password"
          placeholderTextColor="#94A3B8"
          secureTextEntry={!showPassword}
          autoCapitalize="none"
        />
        <Pressable onPress={onToggleShowPassword} hitSlop={10}>
          <Ionicons
            name={showPassword ? 'eye-outline' : 'eye-off-outline'}
            size={19}
            color="#475569"
          />
        </Pressable>
      </View>

      <Text style={styles.fieldLabel}>CONFIRM PASSWORD</Text>
      <View style={styles.inputBox}>
        <Ionicons name="lock-closed-outline" size={18} color="#475569" />
        <TextInput
          style={styles.textInput}
          value={confirmPassword}
          onChangeText={onChangeConfirm}
          placeholder="Re-enter your password"
          placeholderTextColor="#94A3B8"
          secureTextEntry={!showConfirm}
          autoCapitalize="none"
        />
        <Pressable onPress={onToggleShowConfirm} hitSlop={10}>
          <Ionicons
            name={showConfirm ? 'eye-outline' : 'eye-off-outline'}
            size={19}
            color="#475569"
          />
        </Pressable>
      </View>

      <View style={styles.reqCard}>
        <CardPatternBackdrop />
        <Text style={styles.reqTitle}>Password requirements</Text>
        <View style={styles.reqRow}>
          <Ionicons
            name={hasMinLength ? 'checkmark-circle' : 'ellipse-outline'}
            size={17}
            color={hasMinLength ? '#16A34A' : '#CBD5E1'}
          />
          <Text style={[styles.reqTxt, hasMinLength && { color: '#0F172A' }]}>
            At least 8 characters
          </Text>
        </View>
        <View style={styles.reqRow}>
          <Ionicons
            name={hasLetterAndNumber ? 'checkmark-circle' : 'ellipse-outline'}
            size={17}
            color={hasLetterAndNumber ? '#16A34A' : '#CBD5E1'}
          />
          <Text style={[styles.reqTxt, hasLetterAndNumber && { color: '#0F172A' }]}>
            Includes letters and numbers
          </Text>
        </View>
      </View>

      {statusMsg && (
        <View
          style={[
            styles.statusBanner,
            { backgroundColor: statusMsg.ok ? '#ECFDF5' : '#FEF2F2' },
          ]}
        >
          <Text style={{ fontSize: 13.5, color: statusMsg.ok ? '#15803D' : '#DC2626' }}>
            {statusMsg.text}
          </Text>
        </View>
      )}

      <Pressable
        onPress={onSubmit}
        style={({ pressed }) => [
          styles.primaryBtn,
          { backgroundColor: canSubmit ? accent.deep : accent.primary },
          pressed && { opacity: 0.9, transform: [{ scale: 0.99 }] },
        ]}
      >
        <Text style={styles.primaryBtnTxt}>Continue with Google</Text>
      </Pressable>
    </View>
  );
});

export const AccountPrivacyContent: React.FC<{
  shareUsageAnalytics: boolean;
  sendCrashReports: boolean;
  deletionRequested: boolean;
  accentColor: AccentColorKey;
  onToggleUsage: (v: boolean) => void;
  onToggleCrash: (v: boolean) => void;
  onPressDelete: () => void;
}> = React.memo(({
  shareUsageAnalytics,
  sendCrashReports,
  deletionRequested,
  accentColor,
  onToggleUsage,
  onToggleCrash,
  onPressDelete,
}) => {
  const accent = ACCENT_PALETTES[accentColor];

  return (
    <View>
      <Text style={styles.privacyPara}>
        {`At ${APP_INFO.name}, we respect your privacy and give you full control over your data. You can view and update your personal information anytime from your profile settings. We only use your data to improve your experience, such as tracking habits and providing insights, and we do not sell your personal information.`}
      </Text>
      <Text style={styles.privacyPara}>
        You can delete your account at any time from Settings → Account Privacy → Delete Account. Once deleted, all your data will be permanently removed and cannot be recovered. Some information may be retained if required by law.
      </Text>
      <Text style={styles.privacyPara}>
        If you connect third-party services like Apple Health or Google Health Connect, their data usage will follow their own privacy policies, and you can disconnect them anytime.
      </Text>
      <Text style={[styles.privacyPara, { marginBottom: 20 }]}>
        {`If you have any questions, contact us at\n${APP_INFO.privacyEmail}.`}
      </Text>

      <View style={styles.privacyCard}>
        <CardPatternBackdrop />
        <View style={styles.privRow}>
          <View style={[styles.privSquircle, { backgroundColor: accent.tint }]}>
            <Ionicons name="bar-chart-outline" size={18} color={accent.primary} />
          </View>
          <View style={styles.privTextCol}>
            <Text style={styles.privTitle}>Share usage analytics</Text>
            <Text style={styles.privSub}>
              Which features get used, so we know what to improve. Never your habit names, notes or reflections.
            </Text>
          </View>
          <Switch
            value={shareUsageAnalytics}
            onValueChange={onToggleUsage}
            trackColor={{ false: '#CBD5E1', true: accent.primary }}
            thumbColor="#FFFFFF"
          />
        </View>

        <View style={styles.hairline} />

        <View style={styles.privRow}>
          <View style={[styles.privSquircle, { backgroundColor: accent.tint }]}>
            <Ionicons name="bug-outline" size={18} color={accent.primary} />
          </View>
          <View style={styles.privTextCol}>
            <Text style={styles.privTitle}>Send crash reports</Text>
            <Text style={styles.privSub}>
              Technical details when something goes wrong, so we can fix it.
            </Text>
          </View>
          <Switch
            value={sendCrashReports}
            onValueChange={onToggleCrash}
            trackColor={{ false: '#CBD5E1', true: accent.primary }}
            thumbColor="#FFFFFF"
          />
        </View>
      </View>

      <Pressable
        onPress={onPressDelete}
        style={({ pressed }) => [styles.dangerCard, pressed && { opacity: 0.85 }]}
      >
        <View style={styles.dangerIcon}>
          <Ionicons name="trash-outline" size={19} color="#FFFFFF" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.privTitle}>Request to delete account</Text>
          <Text style={styles.privSub}>
            {deletionRequested
              ? 'Deletion request recorded for review'
              : 'Request to closure of your account'}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color="#64748B" />
      </Pressable>
    </View>
  );
});

export const DeleteAccountConfirmModal: React.FC<{
  visible: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}> = React.memo(({ visible, onConfirm, onCancel }) => {
  if (!visible) return null;

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.modalRoot}>
        <Pressable style={styles.backdrop} onPress={onCancel} />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.sheetTitle}>Request account deletion?</Text>
          <Text style={styles.sheetSub}>
            This submits a closure request for your account and associated cloud backups. Local on-device habits remain untouched until confirmed.
          </Text>
          <View style={styles.modalBtnRow}>
            <Pressable onPress={onCancel} style={styles.cancelBtn}>
              <Text style={styles.cancelBtnTxt}>Cancel</Text>
            </Pressable>
            <Pressable onPress={onConfirm} style={styles.confirmDangerBtn}>
              <Text style={styles.confirmDangerTxt}>Request closure</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  leadCopy: {
    fontSize: 14,
    lineHeight: 20,
    color: '#475569',
    marginBottom: 14,
  },
  fieldLabel: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#475569',
    letterSpacing: 0.4,
    marginTop: 8,
    marginBottom: 8,
  },
  inputBox: {
    height: 50,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#ECEFF6',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  textInput: {
    flex: 1,
    fontSize: 15,
    color: '#0F172A',
    paddingVertical: 0,
  },
  reqCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#ECEFF6',
    padding: 16,
    marginTop: 10,
    marginBottom: 18,
    gap: 10,
    overflow: 'hidden',
  },
  reqTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 2,
  },
  reqRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  reqTxt: {
    fontSize: 14,
    color: '#64748B',
  },
  statusBanner: {
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 14,
  },
  primaryBtn: {
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryBtnTxt: {
    fontSize: 15.5,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  privacyPara: {
    fontSize: 13.5,
    lineHeight: 20,
    color: '#1E293B',
    marginBottom: 16,
  },
  privacyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ECEFF6',
    borderBottomWidth: 2,
    borderBottomColor: '#E3E8F5',
    paddingHorizontal: 14,
    overflow: 'hidden',
    marginBottom: 14,
  },
  privRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
  },
  privSquircle: {
    width: 38,
    height: 38,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
  },
  privTextCol: {
    flex: 1,
  },
  privTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
  },
  privSub: {
    fontSize: 12.5,
    color: '#64748B',
    lineHeight: 17.5,
    marginTop: 2,
  },
  hairline: {
    height: 1,
    backgroundColor: '#F1F4F9',
  },
  dangerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#F6E8EA',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#F1D4D8',
    padding: 14,
  },
  dangerIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#DC2626',
    justifyContent: 'center',
    alignItems: 'center',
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
    padding: 20,
    paddingBottom: 26,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginBottom: 14,
  },
  sheetTitle: { fontSize: 17, fontWeight: '700', color: '#0F172A', marginBottom: 6 },
  sheetSub: { fontSize: 13.5, lineHeight: 19, color: '#64748B', marginBottom: 18 },
  modalBtnRow: { flexDirection: 'row', gap: 10 },
  cancelBtn: {
    flex: 1,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#F1F3F8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelBtnTxt: { fontSize: 15, fontWeight: '600', color: '#0F172A' },
  confirmDangerBtn: {
    flex: 1.3,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#DC2626',
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmDangerTxt: { fontSize: 15, fontWeight: '600', color: '#FFFFFF' },
});
