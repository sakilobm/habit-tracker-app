import React, { useEffect } from 'react';
import {
  View,
  StyleSheet,
  Pressable,
  Modal,
  ScrollView,
  Dimensions,
} from 'react-native';
import { Text } from '../common/ThemedText';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import {
  ACCENT_PALETTES,
  AccentColorKey,
  WeeklyReportDay,
  WeeklyReportMode,
} from '../../features/settings/stores/settingsStore';
import {
  WEEKLY_REPORT_DAYS,
  WEEKLY_REPORT_TIME_CHOICES,
} from '../../features/reports/hooks/useWeeklyReportSettings';

const MAX_SHEET_HEIGHT = Math.round(Dimensions.get('window').height * 0.9);

const MODE_OPTIONS: {
  key: WeeklyReportMode;
  title: string;
  subtitle: string;
}[] = [
  {
    key: 'remind',
    title: 'Remind me weekly',
    subtitle: 'Generate the report and send a notification that opens it',
  },
  {
    key: 'generate',
    title: 'Just generate',
    subtitle: "It's ready in the app whenever you look. No notification",
  },
  {
    key: 'off',
    title: 'Off',
    subtitle: 'No weekly report',
  },
];

interface WeeklyReportSettingsModalProps {
  visible: boolean;
  accentColor: AccentColorKey;
  draftMode: WeeklyReportMode;
  draftDay: WeeklyReportDay;
  draftTime: string;
  showTimeChoices: boolean;
  onSelectMode: (mode: WeeklyReportMode) => void;
  onSelectDay: (day: WeeklyReportDay) => void;
  onToggleTimePicker: () => void;
  onSelectTime: (time: string) => void;
  onSave: () => void;
  onClose: () => void;
}

/**
 * Shared Weekly Report Settings Modal Bottom Sheet
 * Mounted by BOTH the outer Habit Reports card gear icon and inner Weekly Report header gear icon.
 */
export const WeeklyReportSettingsModal: React.FC<WeeklyReportSettingsModalProps> = React.memo(({
  visible,
  accentColor,
  draftMode,
  draftDay,
  draftTime,
  showTimeChoices,
  onSelectMode,
  onSelectDay,
  onToggleTimePicker,
  onSelectTime,
  onSave,
  onClose,
}) => {
  const accent = ACCENT_PALETTES[accentColor];
  const sheetY = useSharedValue(64);
  const sheetOpacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      sheetY.value = 64;
      sheetOpacity.value = 0;
      sheetY.value = withSpring(0, { damping: 24, stiffness: 320, mass: 0.72 });
      sheetOpacity.value = withTiming(1, { duration: 150 });
    }
  }, [visible, sheetY, sheetOpacity]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: sheetOpacity.value,
    transform: [{ translateY: sheetY.value }],
  }));

  if (!visible) return null;

  const scheduleDisabled = draftMode === 'off';

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalRoot}>
        <Pressable style={styles.backdrop} onPress={onClose} />

        <Animated.View style={[styles.sheet, animStyle]}>
          <View style={styles.handle} />

          <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
            <View style={styles.modeList}>
              {MODE_OPTIONS.map((opt) => {
                const selected = draftMode === opt.key;
                return (
                  <Pressable
                    key={opt.key}
                    onPress={() => onSelectMode(opt.key)}
                    style={({ pressed }) => [
                      styles.modeCard,
                      selected && {
                        borderColor: accent.primary,
                        backgroundColor: accent.tint,
                      },
                      pressed && { opacity: 0.86 },
                    ]}
                  >
                    <View
                      style={[
                        styles.modeCheckWrap,
                        selected && {
                          borderColor: accent.primary,
                          borderWidth: 1.5,
                          backgroundColor: '#FFFFFF',
                        },
                      ]}
                    >
                      <Ionicons
                        name="checkmark"
                        size={13}
                        color={selected ? accent.primary : '#94A3B8'}
                      />
                    </View>
                    <View style={styles.modeTextCol}>
                      <Text style={styles.modeTitle}>{opt.title}</Text>
                      <Text style={styles.modeSub}>{opt.subtitle}</Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>

            <View style={scheduleDisabled ? styles.disabledBlock : undefined}>
              <Text style={styles.sectionLabel}>Report day</Text>
              <View style={styles.dayList}>
                {WEEKLY_REPORT_DAYS.map((day) => {
                  const selected = draftDay === day;
                  return (
                    <Pressable
                      key={day}
                      disabled={scheduleDisabled}
                      onPress={() => onSelectDay(day)}
                      style={({ pressed }) => [
                        styles.dayPill,
                        selected && { backgroundColor: accent.primary },
                        pressed && { opacity: 0.85 },
                      ]}
                    >
                      <Text style={[styles.dayText, selected && styles.dayTextActive]}>
                        {day}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={styles.sectionLabel}>Reminder time</Text>
              <Pressable
                disabled={scheduleDisabled}
                onPress={onToggleTimePicker}
                style={({ pressed }) => [styles.timeRow, pressed && { opacity: 0.82 }]}
              >
                <Ionicons name="notifications-outline" size={19} color="#64748B" />
                <Text style={styles.timeText}>{draftTime}</Text>
                <Ionicons
                  name={showTimeChoices ? 'chevron-down' : 'chevron-forward'}
                  size={17}
                  color="#64748B"
                />
              </Pressable>

              {showTimeChoices && !scheduleDisabled && (
                <View style={styles.timeChipsWrap}>
                  {WEEKLY_REPORT_TIME_CHOICES.map((t) => {
                    const active = draftTime === t;
                    return (
                      <Pressable
                        key={t}
                        onPress={() => onSelectTime(t)}
                        style={[
                          styles.timeChip,
                          active && {
                            backgroundColor: accent.tint,
                            borderColor: accent.primary,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.timeChipTxt,
                            active && { color: accent.primary, fontWeight: '700' },
                          ]}
                        >
                          {t}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              )}
            </View>
          </ScrollView>

          <Pressable
            onPress={onSave}
            style={({ pressed }) => [
              styles.doneBtn,
              { backgroundColor: accent.primary },
              pressed && { opacity: 0.9, transform: [{ scale: 0.99 }] },
            ]}
          >
            <Text style={styles.doneBtnTxt}>Done</Text>
          </Pressable>
        </Animated.View>
      </View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    justifyContent: 'flex-end',
  },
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
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 22,
    maxHeight: MAX_SHEET_HEIGHT,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginBottom: 14,
  },
  modeList: {
    gap: 10,
    marginBottom: 16,
  },
  modeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1.3,
    borderColor: '#ECEFF6',
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  modeCheckWrap: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modeTextCol: {
    flex: 1,
  },
  modeTitle: {
    fontSize: 15.5,
    fontWeight: '600',
    color: '#0F172A',
  },
  modeSub: {
    fontSize: 13,
    color: '#64748B',
    lineHeight: 18,
    marginTop: 2,
  },
  disabledBlock: {
    opacity: 0.45,
  },
  sectionLabel: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 8,
  },
  dayList: {
    gap: 7,
    marginBottom: 16,
  },
  dayPill: {
    height: 42,
    borderRadius: 21,
    backgroundColor: '#F3F4F8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayText: {
    fontSize: 14.5,
    fontWeight: '600',
    color: '#0F172A',
  },
  dayTextActive: {
    color: '#FFFFFF',
  },
  timeRow: {
    height: 48,
    borderRadius: 16,
    backgroundColor: '#F3F4F8',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  timeText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    color: '#0F172A',
  },
  timeChipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  timeChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
    backgroundColor: '#F3F4F8',
    borderWidth: 1,
    borderColor: '#E5E8F0',
  },
  timeChipTxt: {
    fontSize: 13,
    fontWeight: '500',
    color: '#334155',
  },
  doneBtn: {
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 6,
  },
  doneBtnTxt: {
    fontSize: 15.5,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
