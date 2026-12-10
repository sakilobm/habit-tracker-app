import React, { useEffect } from 'react';
import { View, StyleSheet, Pressable, Switch, Modal, ScrollView } from 'react-native';
import { Text } from '../common/ThemedText';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withTiming } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { ACCENT_PALETTES, AccentColorKey } from '../../features/settings/stores/settingsStore';
import {
  REMINDER_SOUND_OPTIONS,
  REMINDER_TIME_PRESETS,
  ReminderPeriodKey,
} from '../../features/settings/constants/accountFeatureOptions';
import { RemindersSheetType } from '../../features/settings/hooks/useRemindersScreen';
import { HabitWithStatus } from '../../types/habit';
import { CardPatternBackdrop } from '../home/CardPatternBackdrop';

interface ReminderRowProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  accentColor: AccentColorKey;
  iconBg?: string;
  iconFg?: string;
  toggleValue?: boolean;
  onToggle?: (v: boolean) => void;
  rightText?: string;
  onPress?: () => void;
  isLast?: boolean;
  disabled?: boolean;
}

export const ReminderRow: React.FC<ReminderRowProps> = React.memo(({
  icon,
  title,
  subtitle,
  accentColor,
  iconBg,
  iconFg,
  toggleValue,
  onToggle,
  rightText,
  onPress,
  isLast = false,
  disabled = false,
}) => {
  const accent = ACCENT_PALETTES[accentColor];
  const isSwitch = typeof toggleValue === 'boolean' && Boolean(onToggle);

  const inner = (
    <>
      <View style={styles.leftRow}>
        <View style={[styles.iconSquircle, { backgroundColor: iconBg ?? accent.tint }]}>
          <Ionicons name={icon} size={19} color={iconFg ?? accent.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.rowTitle}>{title}</Text>
          <Text style={styles.rowSubtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        </View>
      </View>

      {isSwitch ? (
        <Switch
          value={toggleValue}
          onValueChange={onToggle}
          trackColor={{ false: '#CBD5E1', true: accent.primary }}
          thumbColor="#FFFFFF"
          ios_backgroundColor="#CBD5E1"
        />
      ) : (
        <View style={styles.rightAccessory}>
          {Boolean(rightText) && <Text style={styles.rightText}>{rightText}</Text>}
          <Ionicons name="chevron-forward" size={16} color="#64748B" />
        </View>
      )}
    </>
  );

  if (isSwitch) {
    return (
      <View style={[styles.row, isLast && styles.rowLast, disabled && styles.dimmed]}>
        {inner}
      </View>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        isLast && styles.rowLast,
        disabled && styles.dimmed,
        pressed && { opacity: 0.7 },
      ]}
    >
      {inner}
    </Pressable>
  );
});

const PERIOD_CHIPS: { id: ReminderPeriodKey; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { id: 'morning', label: 'Morning', icon: 'partly-sunny-outline' },
  { id: 'afternoon', label: 'Afternoon', icon: 'sunny-outline' },
  { id: 'evening', label: 'Evening', icon: 'moon-outline' },
  { id: 'custom', label: 'Custom', icon: 'calendar-outline' },
];

export const HabitCheckInPeriodCard: React.FC<{
  accentColor: AccentColorKey;
  dailyCheckInEnabled: boolean;
  selectedPeriod: ReminderPeriodKey;
  milestoneReachedEnabled: boolean;
  dimmed: boolean;
  onToggleDaily: (v: boolean) => void;
  onSelectPeriod: (p: ReminderPeriodKey) => void;
  onToggleMilestone: (v: boolean) => void;
}> = React.memo(({
  accentColor,
  dailyCheckInEnabled,
  selectedPeriod,
  milestoneReachedEnabled,
  dimmed,
  onToggleDaily,
  onSelectPeriod,
  onToggleMilestone,
}) => {
  const accent = ACCENT_PALETTES[accentColor];

  return (
    <View style={styles.card}>
      <CardPatternBackdrop />

      <ReminderRow
        icon="notifications-outline"
        title="Daily Check-in"
        subtitle="Remind me to habits"
        accentColor={accentColor}
        toggleValue={dailyCheckInEnabled}
        onToggle={onToggleDaily}
        disabled={dimmed}
        isLast
      />

      <View style={[styles.chipsGrid, (!dailyCheckInEnabled || dimmed) && styles.dimmed]}>
        {PERIOD_CHIPS.map((chip) => {
          const active = selectedPeriod === chip.id;
          return (
            <Pressable
              key={chip.id}
              onPress={() => onSelectPeriod(chip.id)}
              style={({ pressed }) => [
                styles.periodChip,
                active && { backgroundColor: accent.tint, borderColor: accent.soft },
                pressed && { transform: [{ scale: 0.97 }] },
              ]}
            >
              <Ionicons
                name={chip.icon}
                size={15}
                color={active ? accent.primary : '#1E293B'}
              />
              <Text style={[styles.chipLabel, active && { color: accent.primary, fontWeight: '600' }]}>
                {chip.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.hairline} />

      <ReminderRow
        icon="star-outline"
        title="Milestone reached"
        subtitle="day wise badge achievements"
        accentColor={accentColor}
        toggleValue={milestoneReachedEnabled}
        onToggle={onToggleMilestone}
        disabled={dimmed}
        isLast
      />
    </View>
  );
});

export const RemindersGeneralCard: React.FC<{
  accentColor: AccentColorKey;
  allowNotifications: boolean;
  defaultSound: string;
  onToggleAllow: (v: boolean) => void;
  onPressSound: () => void;
  onPressTimes: () => void;
}> = React.memo(({
  accentColor,
  allowNotifications,
  defaultSound,
  onToggleAllow,
  onPressSound,
  onPressTimes,
}) => {
  const paused = !allowNotifications;
  return (
    <View style={styles.card}>
      <CardPatternBackdrop />
      <ReminderRow
        icon="notifications-outline"
        title="Allow notifications"
        subtitle={allowNotifications ? 'All alerts are active' : 'Notifications are paused'}
        accentColor={accentColor}
        toggleValue={allowNotifications}
        onToggle={onToggleAllow}
      />
      <ReminderRow
        icon="musical-notes-outline"
        title="Default sound"
        subtitle="Choose your notification sound"
        accentColor={accentColor}
        rightText={defaultSound}
        onPress={onPressSound}
        disabled={paused}
      />
      <ReminderRow
        icon="time-outline"
        title="Default times"
        subtitle="Customize your notification times"
        accentColor={accentColor}
        onPress={onPressTimes}
        disabled={paused}
        isLast
      />
    </View>
  );
});

export const RemindersSocialCard: React.FC<{
  accentColor: AccentColorKey;
  friendlyActivity: boolean;
  commentsReactions: boolean;
  challengesBadges: boolean;
  dimmed: boolean;
  onToggleFriendly: (v: boolean) => void;
  onToggleComments: (v: boolean) => void;
  onToggleChallenges: (v: boolean) => void;
}> = React.memo(({
  accentColor,
  friendlyActivity,
  commentsReactions,
  challengesBadges,
  dimmed,
  onToggleFriendly,
  onToggleComments,
  onToggleChallenges,
}) => (
  <View style={styles.card}>
    <CardPatternBackdrop />
    <ReminderRow
      icon="person-outline"
      title="Friendly activity"
      subtitle="When friends complete habits"
      accentColor={accentColor}
      iconBg="#E0F2FE"
      iconFg="#3B82F6"
      toggleValue={friendlyActivity}
      onToggle={onToggleFriendly}
      disabled={dimmed}
    />
    <ReminderRow
      icon="chatbox-ellipses-outline"
      title="Comments & reactions"
      subtitle="Only your shared habits"
      accentColor={accentColor}
      iconBg="#DCFCE7"
      iconFg="#16A34A"
      toggleValue={commentsReactions}
      onToggle={onToggleComments}
      disabled={dimmed}
    />
    <ReminderRow
      icon="trophy-outline"
      title="Challenges & badges"
      subtitle="New unlocks and invites"
      accentColor={accentColor}
      iconBg="#FEF9C3"
      iconFg="#CA8A04"
      toggleValue={challengesBadges}
      onToggle={onToggleChallenges}
      disabled={dimmed}
      isLast
    />
  </View>
));

export const RemindersActionSheets: React.FC<{
  activeSheet: RemindersSheetType;
  accentColor: AccentColorKey;
  selectedSound: string;
  morningTime: string;
  afternoonTime: string;
  eveningTime: string;
  habits: HabitWithStatus[];
  onSelectSound: (sound: string) => void;
  onSelectPeriodTime: (period: 'morning' | 'afternoon' | 'evening', time: string) => void;
  onClose: () => void;
}> = React.memo(({
  activeSheet,
  accentColor,
  selectedSound,
  morningTime,
  afternoonTime,
  eveningTime,
  habits,
  onSelectSound,
  onSelectPeriodTime,
  onClose,
}) => {
  const accent = ACCENT_PALETTES[accentColor];
  const sheetY = useSharedValue(56);
  const sheetOpacity = useSharedValue(0);

  useEffect(() => {
    if (activeSheet) {
      sheetY.value = 56;
      sheetOpacity.value = 0;
      sheetY.value = withSpring(0, { damping: 24, stiffness: 320, mass: 0.72 });
      sheetOpacity.value = withTiming(1, { duration: 150 });
    }
  }, [activeSheet, sheetY, sheetOpacity]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: sheetOpacity.value,
    transform: [{ translateY: sheetY.value }],
  }));

  if (!activeSheet) return null;

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalRoot}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <Animated.View style={[styles.sheet, animStyle]}>
          <View style={styles.handle} />

          {activeSheet === 'sound' && (
            <>
              <Text style={styles.sheetTitle}>Default sound</Text>
              <Text style={styles.sheetSub}>Choose your notification sound</Text>
              {REMINDER_SOUND_OPTIONS.map((sound) => {
                const active = selectedSound === sound;
                return (
                  <Pressable
                    key={sound}
                    onPress={() => onSelectSound(sound)}
                    style={({ pressed }) => [
                      styles.sheetOption,
                      active && { backgroundColor: accent.tint, borderColor: accent.primary },
                      pressed && { opacity: 0.75 },
                    ]}
                  >
                    <Text style={[styles.sheetOptTxt, active && { color: accent.primary, fontWeight: '700' }]}>
                      {sound}
                    </Text>
                    {active && <Ionicons name="checkmark-circle" size={19} color={accent.primary} />}
                  </Pressable>
                );
              })}
            </>
          )}

          {activeSheet === 'defaultTimes' && (
            <>
              <Text style={styles.sheetTitle}>Default times</Text>
              <Text style={styles.sheetSub}>Customize your daily notification schedule</Text>
              {(
                [
                  { key: 'morning', label: 'Morning', current: morningTime },
                  { key: 'afternoon', label: 'Afternoon', current: afternoonTime },
                  { key: 'evening', label: 'Evening', current: eveningTime },
                ] as const
              ).map((slot) => (
                <View key={slot.key} style={styles.timeGroup}>
                  <Text style={styles.timeSlotTitle}>{slot.label}</Text>
                  <View style={styles.timeChipsRow}>
                    {REMINDER_TIME_PRESETS[slot.key].map((t) => {
                      const active = slot.current === t;
                      return (
                        <Pressable
                          key={t}
                          onPress={() => onSelectPeriodTime(slot.key, t)}
                          style={[
                            styles.timeChip,
                            active && { backgroundColor: accent.primary, borderColor: accent.primary },
                          ]}
                        >
                          <Text style={[styles.timeChipTxt, active && { color: '#FFFFFF' }]}>{t}</Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              ))}
              <Pressable onPress={onClose} style={[styles.sheetDoneBtn, { backgroundColor: accent.primary }]}>
                <Text style={styles.sheetDoneTxt}>Save Times</Text>
              </Pressable>
            </>
          )}

          {activeSheet === 'allHabitReminders' && (
            <>
              <Text style={styles.sheetTitle}>Habit Reminders</Text>
              <Text style={styles.sheetSub}>Scheduled alert times per habit</Text>
              <ScrollView style={{ maxHeight: 280 }} showsVerticalScrollIndicator={false}>
                {habits.map((h) => (
                  <View key={h.id} style={styles.habitScheduleRow}>
                    <Text style={styles.habitScheduleName} numberOfLines={1}>{h.title}</Text>
                    <View style={[styles.schedulePill, { backgroundColor: accent.tint }]}>
                      <Text style={[styles.schedulePillTxt, { color: accent.primary }]}>
                        {h.timeOfDay === 'morning'
                          ? morningTime
                          : h.timeOfDay === 'afternoon'
                            ? afternoonTime
                            : eveningTime}
                      </Text>
                    </View>
                  </View>
                ))}
              </ScrollView>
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
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#ECEFF6',
    borderBottomWidth: 2,
    borderBottomColor: '#E3E8F5',
    marginHorizontal: 16,
    paddingHorizontal: 14,
    overflow: 'hidden',
    shadowColor: '#1E293B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 1.5,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F5FA',
  },
  rowLast: { borderBottomWidth: 0 },
  dimmed: { opacity: 0.48 },
  leftRow: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: 12, paddingRight: 10 },
  iconSquircle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rowTitle: { fontSize: 15.5, fontWeight: '600', color: '#0F172A' },
  rowSubtitle: { fontSize: 12.5, color: '#64748B', marginTop: 1.5 },
  rightAccessory: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  rightText: { fontSize: 14, fontWeight: '600', color: '#0F172A' },
  chipsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    paddingBottom: 14,
    paddingTop: 2,
  },
  periodChip: {
    width: '47%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E5E8F0',
    backgroundColor: '#FFFFFF',
  },
  chipLabel: { fontSize: 13.5, fontWeight: '500', color: '#0F172A' },
  hairline: { height: 1, backgroundColor: '#F3F5FA' },
  modalRoot: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15,23,42,0.42)' },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 28,
  },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: '#CBD5E1', alignSelf: 'center', marginBottom: 16 },
  sheetTitle: { fontSize: 18, fontWeight: '700', color: '#0F172A' },
  sheetSub: { fontSize: 13.5, color: '#64748B', marginTop: 2, marginBottom: 14 },
  sheetOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E8ECF4',
    backgroundColor: '#F8FAFC',
    marginBottom: 8,
  },
  sheetOptTxt: { fontSize: 15, fontWeight: '500', color: '#0F172A' },
  timeGroup: { marginBottom: 14 },
  timeSlotTitle: { fontSize: 13, fontWeight: '600', color: '#475569', marginBottom: 8 },
  timeChipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  timeChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
  },
  timeChipTxt: { fontSize: 13, fontWeight: '600', color: '#334155' },
  sheetDoneBtn: {
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 6,
  },
  sheetDoneTxt: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
  habitScheduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  habitScheduleName: { flex: 1, fontSize: 14.5, fontWeight: '600', color: '#0F172A', marginRight: 10 },
  schedulePill: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  schedulePillTxt: { fontSize: 12.5, fontWeight: '600' },
});
