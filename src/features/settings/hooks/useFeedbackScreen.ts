import { useCallback, useState } from 'react';
import { Linking } from 'react-native';
import * as Haptics from 'expo-haptics';
import { APP_INFO } from '../../../constants/appConfig';
import { useSettingsStore } from '../stores/settingsStore';
import { FeedbackTypeKey } from '../constants/supportAndAboutData';

/**
 * Headless Hook: Share Your Thoughts / Feedback Screen
 * Manages feedback category selection, subject, details, optional attachment note, and submission.
 */
export function useFeedbackScreen(initialType?: string) {
  const accentColor = useSettingsStore((s) => s.accentColor);
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);

  const normalizedType: FeedbackTypeKey =
    initialType === 'feature' || initialType === 'bug' || initialType === 'appreciation'
      ? initialType
      : 'general';

  const [feedbackType, setFeedbackType] = useState<FeedbackTypeKey>(normalizedType);
  const [subject, setSubject] = useState('');
  const [details, setDetails] = useState('');
  const [attachmentLabel, setAttachmentLabel] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const canSubmit = subject.trim().length > 0 && details.trim().length > 0;

  const selectType = useCallback(
    (type: FeedbackTypeKey) => {
      if (hapticsEnabled) void Haptics.selectionAsync();
      setFeedbackType(type);
      setSubmitted(false);
    },
    [hapticsEnabled]
  );

  const toggleSampleAttachment = useCallback(() => {
    if (hapticsEnabled) void Haptics.selectionAsync();
    setAttachmentLabel((prev) => (prev ? null : 'diagnostics_snapshot.txt attached'));
  }, [hapticsEnabled]);

  const submitFeedback = useCallback(() => {
    if (!canSubmit) return;
    if (hapticsEnabled) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const mailSubject = encodeURIComponent(`[${feedbackType.toUpperCase()}] ${subject.trim()}`);
    const mailBody = encodeURIComponent(
      `${details.trim()}${attachmentLabel ? `\n\nAttachment: ${attachmentLabel}` : ''}`
    );
    void Linking.openURL(`mailto:${APP_INFO.supportEmail}?subject=${mailSubject}&body=${mailBody}`).catch(
      () => {}
    );
    setSubmitted(true);
    setSubject('');
    setDetails('');
    setAttachmentLabel(null);
  }, [canSubmit, hapticsEnabled, feedbackType, subject, details, attachmentLabel]);

  return {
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
  };
}
