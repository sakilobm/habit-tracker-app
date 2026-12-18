import React, { useState } from 'react';
import { View, StyleSheet, Pressable, Switch, Modal } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Text } from '../../common/ThemedText';
import { CardPatternBackdrop } from '../../home/CardPatternBackdrop';
import { SectionEyebrow } from '../CreateHabitHeader';
import { CreateHabitDurationDial } from '../CreateHabitDurationDial';
import {
  formatReminderClock,
  HabitReminderConfig,
} from '../../../features/habits/constants/habitCreationData';
import { AutoTrackMode, EditTaskType } from '../../../features/habits/hooks/useEditHabit';
import { HabitChallengeItem } from '../../../features/settings/stores/settingsStore';
import { FrequencyType, HabitComparator } from '../../../types/habit';

const AUTO_TRACK_LABELS: Record<AutoTrackMode, string> = {
  off: 'Off',
  health: 'Health',
  usage: 'App usage',
  place: 'Location',
};

const COMPARE_LABELS: Record<HabitComparator, string> = {
  at_least: '≥  At least',
  exact: '=  Equal to',
  at_most: '≤  At most',
  less_than: '<  Less than',
  greater_than: '>  Greater than',
};

/**
 * 04 DURATION / TARGET + Auto-track Card (adaptive by task type)
 */
export const HabitEditMeasureSection: React.FC<{
  taskType: EditTaskType;
  targetValue: number;
  unit: string;
  comparator: HabitComparator;
  autoTrackLabel: string;
  accentPrimary: string;
  accentSoft: string;
  accentTint: string;
  onSetDialMinutes: (m: number) => void;
  onChangeDelta: (delta: number) => void;
  onStepCount: (delta: number) => void;
  onOpenComparator: () => void;
  onOpenAutoTrack: () => void;
  onOpenTaskType: () => void;
}> = React.memo(
  ({
    taskType,
    targetValue,
    unit,
    comparator,
    autoTrackLabel,
    accentPrimary,
    accentSoft,
    accentTint,
    onSetDialMinutes,
    onChangeDelta,
    onStepCount,
    onOpenComparator,
    onOpenAutoTrack,
    onOpenTaskType,
  }) => (
    <View style={styles.sectionBlock}>
      <SectionEyebrow
        num="04"
        label={taskType === 'duration' ? 'DURATION' : 'TARGET'}
        rightText="Change type"
        accentColor={accentPrimary}
        onPressRight={onOpenTaskType}
      />

      {taskType === 'duration' ? (
        <CreateHabitDurationDial
          minutes={targetValue}
          comparator={comparator}
          accentPrimary={accentPrimary}
          accentSoft={accentSoft}
          accentTint={accentTint}
          showComparatorDropdown
          onSetDialMinutes={onSetDialMinutes}
          onSelectTotalMinutes={onSetDialMinutes}
          onChangeDelta={onChangeDelta}
          onCycleComparator={onOpenComparator}
        />
      ) : taskType === 'yes_no' ? (
        <View style={styles.yesNoCard}>
          <CardPatternBackdrop />
          <View style={[styles.yesNoIconBox, { backgroundColor: accentTint }]}>
            <Ionicons name="checkmark-circle-outline" size={24} color={accentPrimary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.rowTitle}>Simple daily check-off</Text>
            <Text style={styles.rowSub}>Tap once to mark this habit done each day</Text>
          </View>
        </View>
      ) : (
        <View style={styles.countCard}>
          <CardPatternBackdrop />
          <View style={styles.countRow}>
            <Pressable onPress={() => onStepCount(-1)} style={styles.stepCircle}>
              <Ionicons name="remove" size={20} color="#0F172A" />
            </Pressable>
            <View style={{ alignItems: 'center' }}>
              <Text style={styles.countVal}>{targetValue}</Text>
              <Text style={styles.countUnit}>{unit}</Text>
            </View>
            <Pressable onPress={() => onStepCount(1)} style={styles.stepCircle}>
              <Ionicons name="add" size={20} color="#0F172A" />
            </Pressable>
          </View>
          <Pressable
            onPress={onOpenComparator}
            style={[styles.countCmpBtn, { backgroundColor: accentTint }]}
          >
            <Text style={[styles.countCmpTxt, { color: accentPrimary }]}>
              {COMPARE_LABELS[comparator]} ▾
            </Text>
          </Pressable>
        </View>
      )}

      <Pressable onPress={onOpenAutoTrack} style={styles.autoTrackCard}>
        <CardPatternBackdrop />
        <Ionicons name="hardware-chip-outline" size={21} color="#0F172A" style={{ marginLeft: 2 }} />
        <View style={{ flex: 1 }}>
          <Text style={styles.rowTitle}>Auto-track</Text>
          <Text style={styles.rowSub}>Log it from Health, app usage or a place</Text>
        </View>
        <Text style={styles.trailingMuted} numberOfLines={1}>{autoTrackLabel}</Text>
      </Pressable>
    </View>
  )
);

/**
 * 05 FREQUENCY · 06 START DATE · 07 DEADLINE · 08 REMINDER · CHALLENGE (Screenshots 2 & 3)
 */
export const HabitEditScheduleAndMetaSection: React.FC<{
  frequencyType: FrequencyType;
  frequencyDays: number[];
  frequencyMeta: { title: string; sub: string };
  startRelativeLabel: string;
  endDateEnabled: boolean;
  endDateLabel: string;
  remindersEnabled: boolean;
  reminders: HabitReminderConfig[];
  linkedChallenge: HabitChallengeItem | null;
  accentPrimary: string;
  accentTint: string;
  onSelectFrequency: (f: FrequencyType) => void;
  onToggleCustomDay: (isoDay: number) => void;
  onOpenStartDate: () => void;
  onToggleEndDate: (val: boolean) => void;
  onOpenEndDate: () => void;
  onToggleReminders: (val: boolean) => void;
  onCreateNewReminder: () => void;
  onEditReminder: (r: HabitReminderConfig) => void;
  onDeleteReminder: (id: string) => void;
  onOpenChallenge: () => void;
}> = React.memo(
  ({
    frequencyType,
    frequencyDays,
    frequencyMeta,
    startRelativeLabel,
    endDateEnabled,
    endDateLabel,
    remindersEnabled,
    reminders,
    linkedChallenge,
    accentPrimary,
    accentTint,
    onSelectFrequency,
    onToggleCustomDay,
    onOpenStartDate,
    onToggleEndDate,
    onOpenEndDate,
    onToggleReminders,
    onCreateNewReminder,
    onEditReminder,
    onDeleteReminder,
    onOpenChallenge,
  }) => {
    const [freqExpanded, setFreqExpanded] = useState(false);
    const [timesPerWeek, setTimesPerWeek] = useState(() =>
      Math.max(1, Math.min(7, frequencyDays.length || 3))
    );
    const [everyNDays, setEveryNDays] = useState(2);
    const [monthDay, setMonthDay] = useState(1);
    const [customMode, setCustomMode] = useState<'every_day' | 'weekdays' | 'specific' | 'x_per_week' | 'every_n' | 'monthly'>(
      frequencyType === 'weekdays' ? 'weekdays' : frequencyType === 'custom' ? 'specific' : 'every_day'
    );

    const activeFreqTitle =
      customMode === 'x_per_week'
        ? `${timesPerWeek}× per week`
        : customMode === 'every_n'
          ? `Every ${everyNDays} days`
          : customMode === 'monthly'
            ? `Monthly · Day ${monthDay}`
            : frequencyMeta.title;
    const activeFreqSub =
      customMode === 'x_per_week'
        ? `Flexible choice (${timesPerWeek} days a week)`
        : customMode === 'every_n'
          ? `Repeats every ${everyNDays} days`
          : customMode === 'monthly'
            ? `Repeats on day ${monthDay} of each month`
            : frequencyMeta.sub;

    const freqOptions: {
      id: typeof customMode;
      title: string;
      sub: string;
      icon: keyof typeof Ionicons.glyphMap;
      freq: FrequencyType;
    }[] = [
      { id: 'every_day', title: 'Every day', sub: 'Repeat 7 days a week', icon: 'calendar-outline', freq: 'every_day' },
      { id: 'weekdays', title: 'Weekdays only', sub: 'Mon to Fri', icon: 'calendar-clear-outline', freq: 'weekdays' },
      { id: 'specific', title: 'Specific days', sub: 'Pick weekdays manually', icon: 'calendar-number-outline', freq: 'custom' },
      { id: 'x_per_week', title: 'X times per week', sub: 'Flexible day choice', icon: 'today-outline', freq: 'custom' },
      { id: 'every_n', title: 'Every N days', sub: 'Repeat at custom interval', icon: 'code-outline', freq: 'custom' },
      { id: 'monthly', title: 'Monthly', sub: 'Repeat on dates of the month', icon: 'calendar-outline', freq: 'custom' },
    ];

    const dayLabels = [
      { n: 1, l: 'M' }, { n: 2, l: 'T' }, { n: 3, l: 'W' }, { n: 4, l: 'T' },
      { n: 5, l: 'F' }, { n: 6, l: 'S' }, { n: 7, l: 'S' },
    ];

    return (
      <View style={{ gap: 18 }}>
        {/* 05 FREQUENCY (Expandable 6-Option Selector matching Screenshot 5) */}
        <View>
          <SectionEyebrow
            num="05"
            label="FREQUENCY"
            rightText={freqExpanded ? 'Done' : undefined}
            accentColor={accentPrimary}
            onPressRight={freqExpanded ? () => setFreqExpanded(false) : undefined}
          />
          {!freqExpanded ? (
            <View style={[styles.freqCard, { backgroundColor: accentTint }]}>
              <View style={[styles.iconBadge, { backgroundColor: `${accentPrimary}20` }]}>
                <Ionicons name="calendar-outline" size={20} color={accentPrimary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowTitle}>{activeFreqTitle}</Text>
                <Text style={styles.rowSub}>{activeFreqSub}</Text>
              </View>
              <Pressable
                onPress={() => {
                  void Haptics.selectionAsync();
                  setFreqExpanded(true);
                }}
                style={[styles.changePill, { backgroundColor: `${accentPrimary}1E` }]}
              >
                <Text style={[styles.changePillTxt, { color: accentPrimary }]}>Change</Text>
              </Pressable>
            </View>
          ) : (
            <View style={{ gap: 10 }}>
              {freqOptions.map((opt) => {
                const active = customMode === opt.id;
                return (
                  <View key={opt.id}>
                    <Pressable
                      onPress={() => {
                        void Haptics.selectionAsync();
                        setCustomMode(opt.id);
                        onSelectFrequency(opt.freq);
                      }}
                      style={[
                        styles.freqOptCard,
                        active && { backgroundColor: accentTint, borderColor: `${accentPrimary}44` },
                      ]}
                    >
                      {!active && <CardPatternBackdrop />}
                      <View style={[styles.freqOptIcon, active && { backgroundColor: `${accentPrimary}22` }]}>
                        <Ionicons name={opt.icon} size={19} color={active ? accentPrimary : '#334155'} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.rowTitle}>{opt.title}</Text>
                        <Text style={styles.rowSub}>{opt.sub}</Text>
                      </View>
                      {active ? (
                        <Ionicons name="checkmark-circle" size={24} color={accentPrimary} />
                      ) : (
                        <View style={styles.freqRadioOff} />
                      )}
                    </Pressable>
                    {active && opt.id === 'specific' && (
                      <View style={styles.daysPickRow}>
                        {dayLabels.map((d) => {
                          const on = frequencyDays.includes(d.n);
                          return (
                            <Pressable
                              key={d.n}
                              onPress={() => onToggleCustomDay(d.n)}
                              style={[
                                styles.dayPickCircle,
                                on && { backgroundColor: accentPrimary, borderColor: accentPrimary },
                              ]}
                            >
                              <Text style={[styles.dayPickTxt, on && { color: '#FFFFFF' }]}>{d.l}</Text>
                            </Pressable>
                          );
                        })}
                      </View>
                    )}
                    {active && opt.id === 'x_per_week' && (
                      <View style={styles.inlineStepper}>
                        <Pressable
                          onPress={() => {
                            void Haptics.selectionAsync();
                            setTimesPerWeek((v) => Math.max(1, v - 1));
                          }}
                          style={styles.miniStepBtn}
                        >
                          <Ionicons name="remove" size={18} color="#0F172A" />
                        </Pressable>
                        <Text style={styles.inlineStepperTxt}>
                          {timesPerWeek} {timesPerWeek === 1 ? 'time' : 'times'} / week
                        </Text>
                        <Pressable
                          onPress={() => {
                            void Haptics.selectionAsync();
                            setTimesPerWeek((v) => Math.min(7, v + 1));
                          }}
                          style={styles.miniStepBtn}
                        >
                          <Ionicons name="add" size={18} color="#0F172A" />
                        </Pressable>
                      </View>
                    )}
                    {active && opt.id === 'every_n' && (
                      <View style={styles.inlineStepper}>
                        <Pressable
                          onPress={() => {
                            void Haptics.selectionAsync();
                            setEveryNDays((v) => Math.max(2, v - 1));
                          }}
                          style={styles.miniStepBtn}
                        >
                          <Ionicons name="remove" size={18} color="#0F172A" />
                        </Pressable>
                        <Text style={styles.inlineStepperTxt}>Every {everyNDays} days</Text>
                        <Pressable
                          onPress={() => {
                            void Haptics.selectionAsync();
                            setEveryNDays((v) => Math.min(30, v + 1));
                          }}
                          style={styles.miniStepBtn}
                        >
                          <Ionicons name="add" size={18} color="#0F172A" />
                        </Pressable>
                      </View>
                    )}
                    {active && opt.id === 'monthly' && (
                      <View style={styles.inlineStepper}>
                        <Pressable
                          onPress={() => {
                            void Haptics.selectionAsync();
                            setMonthDay((v) => Math.max(1, v - 1));
                          }}
                          style={styles.miniStepBtn}
                        >
                          <Ionicons name="remove" size={18} color="#0F172A" />
                        </Pressable>
                        <Text style={styles.inlineStepperTxt}>Day {monthDay} of each month</Text>
                        <Pressable
                          onPress={() => {
                            void Haptics.selectionAsync();
                            setMonthDay((v) => Math.min(31, v + 1));
                          }}
                          style={styles.miniStepBtn}
                        >
                          <Ionicons name="add" size={18} color="#0F172A" />
                        </Pressable>
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          )}
        </View>

      {/* 06 START DATE */}
      <View>
        <SectionEyebrow num="06" label="START DATE" />
        <Pressable onPress={onOpenStartDate} style={styles.whiteCard}>
          <CardPatternBackdrop />
          <View style={styles.grayIconBadge}>
            <Ionicons name="calendar-outline" size={20} color="#0F172A" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.startsLabel}>Starts</Text>
            <Text style={styles.startsValue}>{startRelativeLabel}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
        </Pressable>
      </View>

      {/* 07 DEADLINE */}
      <View>
        <View style={styles.eyebrowRow}>
          <SectionEyebrow num="07" label="DEADLINE" />
          <Text style={styles.optionalTag}>optional</Text>
        </View>
        <View style={styles.whiteCardCol}>
          <CardPatternBackdrop />
          <View style={styles.whiteCardInner}>
            <View style={styles.grayIconBadge}>
              <Ionicons name="flag-outline" size={19} color="#0F172A" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>Set an end date</Text>
              <Text style={styles.rowSub}>Useful for challenges or short-term goals</Text>
            </View>
            <Switch
              value={endDateEnabled}
              onValueChange={onToggleEndDate}
              trackColor={{ false: '#334155', true: accentPrimary }}
              thumbColor="#FFFFFF"
            />
          </View>
          {endDateEnabled && (
            <Pressable onPress={onOpenEndDate} style={styles.subActionBar}>
              <Text style={styles.subActionTxt}>Ends on {endDateLabel}</Text>
              <Ionicons name="chevron-forward" size={16} color={accentPrimary} />
            </Pressable>
          )}
        </View>
      </View>

      {/* 08 REMINDER */}
      <View>
        <SectionEyebrow num="08" label="REMINDER" />
        <View style={styles.whiteCardCol}>
          <CardPatternBackdrop />
          <View style={styles.whiteCardInner}>
            <View style={styles.grayIconBadge}>
              <Ionicons name="alarm-outline" size={20} color="#0F172A" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>Times & reminders</Text>
              <Text style={styles.rowSub}>
                {remindersEnabled && reminders.length > 0
                  ? `${reminders.length} ${reminders.length === 1 ? 'time' : 'times'} set`
                  : 'Anytime · no set times'}
              </Text>
            </View>
            <Switch
              value={remindersEnabled}
              onValueChange={onToggleReminders}
              trackColor={{ false: '#334155', true: accentPrimary }}
              thumbColor="#FFFFFF"
            />
          </View>

          {remindersEnabled && (
            <View style={styles.remBody}>
              <View style={styles.remListHead}>
                <Text style={styles.remListHeadTxt}>Custom Reminders ({reminders.length})</Text>
                <Pressable onPress={onCreateNewReminder} style={styles.createNewBtn}>
                  <Text style={styles.createNewTxt}>Create new</Text>
                  <Ionicons name="notifications-outline" size={16} color="#0F172A" />
                </Pressable>
              </View>
              {reminders.map((rem) => (
                <Pressable key={rem.id} onPress={() => onEditReminder(rem)} style={styles.remItemRow}>
                  <View style={styles.remBellCircle}>
                    <Ionicons name="notifications-outline" size={16} color="#0F172A" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.remTime}>
                      {formatReminderClock(rem.startHour12, rem.startMinute, rem.startAmPm)} –{' '}
                      {formatReminderClock(rem.endHour12, rem.endMinute, rem.endAmPm)}
                    </Text>
                    <Text style={styles.remMeta}>{rem.contextLabel} · {rem.alert}</Text>
                  </View>
                  <Pressable onPress={() => onDeleteReminder(rem.id)} style={styles.trashBtn}>
                    <Ionicons name="trash-outline" size={16} color="#EF4444" />
                  </Pressable>
                </Pressable>
              ))}
            </View>
          )}
        </View>
      </View>

      {/* CHALLENGE */}
      <View>
        <View style={styles.eyebrowRow}>
          <SectionEyebrow num="•" label="CHALLENGE" />
          <Text style={styles.optionalTag}>optional</Text>
        </View>
        <Pressable onPress={onOpenChallenge} style={styles.whiteCard}>
          <CardPatternBackdrop />
          <View style={styles.grayIconBadge}>
            <Ionicons name="trophy-outline" size={20} color="#0F172A" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.rowTitle}>
              {linkedChallenge ? linkedChallenge.title : 'Part of a challenge'}
            </Text>
            <Text style={styles.rowSub}>See how the challenge is going</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
        </Pressable>
      </View>
      </View>
    );
  }
);

export { AutoTrackModal } from './HabitAutoTrackSheets';

/**
 * Task Type Switcher Sheet (Duration / Count / Yes-No)
 */
export const TaskTypeModal: React.FC<{
  visible: boolean;
  selected: EditTaskType;
  accentColor: string;
  onSelect: (t: EditTaskType) => void;
  onClose: () => void;
}> = React.memo(({ visible, selected, accentColor, onSelect, onClose }) => {
  if (!visible) return null;
  const options: { id: EditTaskType; title: string; sub: string; icon: string }[] = [
    { id: 'duration', title: 'Duration', sub: 'Track time spent with the circular dial', icon: 'timer-outline' },
    { id: 'count', title: 'Count / Number', sub: 'Reach a daily amount (glasses, pages, times)', icon: 'grid-outline' },
    { id: 'yes_no', title: 'Yes / No', sub: 'Simple daily check-off', icon: 'checkmark-circle-outline' },
  ];

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <GestureHandlerRootView style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.sheetHeading}>Task type</Text>
          <View style={{ gap: 10 }}>
            {options.map((opt) => {
              const active = opt.id === selected;
              return (
                <Pressable
                  key={opt.id}
                  onPress={() => onSelect(opt.id)}
                  style={[
                    styles.sheetRow,
                    active && { borderColor: accentColor, backgroundColor: `${accentColor}12` },
                  ]}
                >
                  <Ionicons name={opt.icon as any} size={20} color={active ? accentColor : '#1E293B'} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rowTitle}>{opt.title}</Text>
                    <Text style={styles.rowSub}>{opt.sub}</Text>
                  </View>
                  {active && <Ionicons name="checkmark-circle" size={20} color={accentColor} />}
                </Pressable>
              );
            })}
          </View>
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
});

const styles = StyleSheet.create({
  sectionBlock: { marginTop: 18 },
  yesNoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#ECEFF5',
  },
  yesNoIconBox: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 20,
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#ECEFF5',
  },
  countRow: { flexDirection: 'row', alignItems: 'center', gap: 28 },
  stepCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F3F4F8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  countVal: { fontSize: 32, fontWeight: '800', color: '#0F172A' },
  countUnit: { fontSize: 13, color: '#64748B', marginTop: 2 },
  countCmpBtn: {
    marginTop: 14,
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 999,
  },
  countCmpTxt: { fontSize: 13.5, fontWeight: '700' },
  autoTrackCard: {
    marginTop: 14,
    marginBottom: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#EAEAF0',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 14,
    overflow: 'hidden',
  },
  trailingMuted: { fontSize: 14, fontWeight: '500', color: '#64748B' },
  freqCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 20,
    padding: 14,
  },
  freqOptCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ECEFF5',
    padding: 14,
    overflow: 'hidden',
  },
  freqOptIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#F1F2F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  freqRadioOff: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#ECEDF3',
  },
  daysPickRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10, paddingHorizontal: 4 },
  dayPickCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayPickTxt: { fontSize: 13.5, fontWeight: '700', color: '#475569' },
  inlineStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F3F4F8',
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginTop: 8,
  },
  miniStepBtn: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  inlineStepperTxt: { fontSize: 14.5, fontWeight: '700', color: '#0F172A' },
  iconBadge: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  grayIconBadge: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  changePill: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999 },
  changePillTxt: { fontSize: 13.5, fontWeight: '700' },
  whiteCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#ECEFF5',
  },
  whiteCardCol: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#ECEFF5',
  },
  whiteCardInner: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  startsLabel: { fontSize: 12.5, color: '#64748B' },
  startsValue: { fontSize: 16, fontWeight: '700', color: '#0F172A', marginTop: 1 },
  rowTitle: { fontSize: 15, fontWeight: '600', color: '#0F172A' },
  rowSub: { fontSize: 12.5, color: '#64748B', marginTop: 2 },
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  optionalTag: { fontSize: 12.5, color: '#64748B', marginBottom: 8 },
  subActionBar: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  subActionTxt: { fontSize: 14, fontWeight: '600', color: '#0F172A' },
  remBody: { marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#F1F5F9', gap: 10 },
  remListHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  remListHeadTxt: { fontSize: 13.5, fontWeight: '700', color: '#0F172A' },
  createNewBtn: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  createNewTxt: { fontSize: 13.5, fontWeight: '600', color: '#0F172A' },
  remItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#F3F4F8',
    borderRadius: 14,
    padding: 10,
  },
  remBellCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  remTime: { fontSize: 14, fontWeight: '700', color: '#0F172A' },
  remMeta: { fontSize: 12, color: '#64748B', marginTop: 1 },
  trashBtn: { padding: 6 },
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(15, 23, 42, 0.38)' },
  backdrop: { flex: 1 },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 18,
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
  sheetHeading: { fontSize: 18, fontWeight: '700', color: '#0F172A', marginBottom: 14 },
  sheetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#F8FAFC',
  },
});
