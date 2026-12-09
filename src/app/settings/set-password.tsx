import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SettingsHeader } from '../../components/settings/SettingsHeader';
import { SetPasswordForm } from '../../components/settings/PasswordAndPrivacyWidgets';
import { useSetPasswordScreen } from '../../features/settings/hooks/useSetPasswordScreen';
import { useKeyboardHeight } from '../../features/settings/hooks/useKeyboardHeight';

/**
 * Declarative Set Password View Shell (< 150 lines)
 */
export default function SetPasswordScreen() {
  const insets = useSafeAreaInsets();
  const keyboardHeight = useKeyboardHeight(true);
  const {
    accentColor,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    showPassword,
    showConfirm,
    toggleShowPassword,
    toggleShowConfirm,
    hasMinLength,
    hasLetterAndNumber,
    canSubmit,
    statusMsg,
    submitWithGoogle,
  } = useSetPasswordScreen();

  return (
    <View style={styles.container}>
      <SettingsHeader title="Set Password" />

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 20) + keyboardHeight + 28 },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <SetPasswordForm
          password={password}
          confirmPassword={confirmPassword}
          showPassword={showPassword}
          showConfirm={showConfirm}
          hasMinLength={hasMinLength}
          hasLetterAndNumber={hasLetterAndNumber}
          canSubmit={canSubmit}
          accentColor={accentColor}
          statusMsg={statusMsg}
          onChangePassword={setPassword}
          onChangeConfirm={setConfirmPassword}
          onToggleShowPassword={toggleShowPassword}
          onToggleShowConfirm={toggleShowConfirm}
          onSubmit={submitWithGoogle}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F7FB' },
  scrollContent: { padding: 16 },
});
