import React from 'react';
import { View, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FeedbackFormSection } from '../../components/settings/HelpAboutFeedbackWidgets';
import { useFeedbackScreen } from '../../features/settings/hooks/useFeedbackScreen';
import { useKeyboardHeight } from '../../features/settings/hooks/useKeyboardHeight';

/**
 * Declarative Share Your Thoughts / Feedback View Shell (< 150 lines)
 */
export default function FeedbackScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const keyboardHeight = useKeyboardHeight(true);
  const params = useLocalSearchParams<{ type?: string }>();

  const {
    accentColor,
    feedbackType,
    selectType,
    subject,
    setSubject,
    details,
    setDetails,
    attachmentLabel,
    toggleSampleAttachment,
    canSubmit,
    submitted,
    submitFeedback,
  } = useFeedbackScreen(params.type);

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <View style={[styles.topBackRow, { paddingTop: Math.max(insets.top, 20) + 6 }]}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={12}
          style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.6 }]}
        >
          <Ionicons name="chevron-back" size={23} color="#0F172A" />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 20) + keyboardHeight + 28 },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <FeedbackFormSection
          feedbackType={feedbackType}
          subject={subject}
          details={details}
          attachmentLabel={attachmentLabel}
          canSubmit={canSubmit}
          submitted={submitted}
          accentColor={accentColor}
          onSelectType={selectType}
          onChangeSubject={setSubject}
          onChangeDetails={setDetails}
          onToggleAttachment={toggleSampleAttachment}
          onSubmit={submitFeedback}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F7FB' },
  topBackRow: { paddingHorizontal: 14, paddingBottom: 4 },
  backBtn: { width: 34, height: 34, justifyContent: 'center', alignItems: 'center' },
  scrollContent: { paddingHorizontal: 16, paddingTop: 4 },
});
