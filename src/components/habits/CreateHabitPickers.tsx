import React, { useMemo, useState, useCallback } from 'react';
import { View, StyleSheet, Modal, Pressable, ScrollView, LayoutChangeEvent, useWindowDimensions } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import {
  GestureHandlerRootView,
  usePanGesture,
  GestureDetector,
} from 'react-native-gesture-handler';
import { scheduleOnRN } from 'react-native-worklets';
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
} from 'date-fns';
import { Text, TextInput } from '../common/ThemedText';
import { CardPatternBackdrop } from '../home/CardPatternBackdrop';
import { FrequencyType, TimeOfDay } from '../../types/habit';
import {
  addMinutesToClock,
  EXTRA_HABIT_ICONS,
  HabitReminderConfig,
  hexToHsv,
  hsvToHex,
  isSameReminderTime,
  REMINDER_ALERT_OPTIONS,
  REMINDER_DURATION_OPTIONS,
  REMINDER_TRIGGER_OPTIONS,
  ReminderAlertType,
  ReminderTriggerType,
} from '../../features/habits/constants/habitCreationData';
import type { useCreateHabitWizard } from '../../features/habits/hooks/useCreateHabitWizard';
import { AllPresetsModal, MeasuredInModal } from './CreateHabitModals';

/* -------------------------------------------------------------------------- */
/* 1. Pick a Time Bottom Sheet (Screenshots 2-5)                               */
/* -------------------------------------------------------------------------- */

interface TimeDrumProps {
  hour12: number;
  minute: number;
  ampm: 'AM' | 'PM';
  onChange: (h12: number, min: number, ap: 'AM' | 'PM') => void;
}

const TimeWheelColumnGroup: React.FC<TimeDrumProps> = React.memo(
  ({ hour12, minute, ampm, onChange }) => {
    const prevH = hour12 === 1 ? 12 : hour12 - 1;
    const nextH = hour12 === 12 ? 1 : hour12 + 1;
    const prevM = (minute + 59) % 60;
    const nextM = (minute + 1) % 60;

    return (
      <View style={styles.drumGroup}>
        {/* Hour Drum */}
        <View style={styles.drumCol}>
          <Pressable onPress={() => onChange(prevH, minute, ampm)} hitSlop={6}>
            <Text style={styles.drumDim}>{prevH}</Text>
          </Pressable>
          <View style={styles.drumCenterPill}>
            <CardPatternBackdrop />
            <Text style={styles.drumActive}>{hour12}</Text>
          </View>
          <Pressable onPress={() => onChange(nextH, minute, ampm)} hitSlop={6}>
            <Text style={styles.drumDim}>{nextH}</Text>
          </Pressable>
        </View>

        {/* Minute Drum */}
        <View style={styles.drumCol}>
          <Pressable onPress={() => onChange(hour12, prevM, ampm)} hitSlop={6}>
            <Text style={styles.drumDim}>{prevM.toString().padStart(2, '0')}</Text>
          </Pressable>
          <View style={styles.drumCenterPill}>
            <CardPatternBackdrop />
            <Text style={styles.drumActive}>{minute.toString().padStart(2, '0')}</Text>
          </View>
          <Pressable onPress={() => onChange(hour12, nextM, ampm)} hitSlop={6}>
            <Text style={styles.drumDim}>{nextM.toString().padStart(2, '0')}</Text>
          </Pressable>
        </View>

        {/* AM/PM Drum */}
        <View style={styles.drumCol}>
          <Pressable onPress={() => onChange(hour12, minute, ampm === 'AM' ? 'PM' : 'AM')} hitSlop={6}>
            <Text style={styles.drumDim}>{ampm === 'AM' ? ' ' : 'AM'}</Text>
          </Pressable>
          <Pressable
            onPress={() => onChange(hour12, minute, ampm === 'AM' ? 'PM' : 'AM')}
            style={styles.drumAmPmPill}
          >
            <CardPatternBackdrop />
            <Text style={styles.drumActive}>{ampm}</Text>
          </Pressable>
          <Pressable onPress={() => onChange(hour12, minute, ampm === 'AM' ? 'PM' : 'AM')} hitSlop={6}>
            <Text style={styles.drumDim}>{ampm === 'AM' ? 'PM' : ' '}</Text>
          </Pressable>
        </View>
      </View>
    );
  }
);

interface PickTimeModalProps {
  visible: boolean;
  initialReminder: HabitReminderConfig | null;
  existingReminders: HabitReminderConfig[];
  accentPrimary: string;
  accentTint: string;
  onSave: (draft: Omit<HabitReminderConfig, 'id'>) => void;
  onClose: () => void;
}

const SUGGESTED_SLOTS: { h: number; m: number; ap: 'AM' | 'PM' }[] = [
  { h: 8, m: 0, ap: 'AM' },
  { h: 9, m: 0, ap: 'AM' },
  { h: 12, m: 0, ap: 'PM' },
  { h: 2, m: 0, ap: 'PM' },
  { h: 6, m: 0, ap: 'PM' },
  { h: 8, m: 0, ap: 'PM' },
  { h: 9, m: 0, ap: 'PM' },
];

const PickTimeModalContent: React.FC<Omit<PickTimeModalProps, 'visible'>> = ({
  initialReminder,
  existingReminders,
  accentPrimary,
  accentTint,
  onSave,
  onClose,
}) => {
  const defaultSlot = useMemo(() => {
    if (initialReminder) return null;
    return (
      SUGGESTED_SLOTS.find(
        (slot) =>
          !existingReminders.some(
            (r) =>
              r.startHour12 === slot.h &&
              r.startMinute === slot.m &&
              r.startAmPm === slot.ap
          )
      ) ?? SUGGESTED_SLOTS[0]
    );
  }, [initialReminder, existingReminders]);

  const [startH, setStartH] = useState(initialReminder?.startHour12 ?? defaultSlot?.h ?? 8);
  const [startM, setStartM] = useState(initialReminder?.startMinute ?? defaultSlot?.m ?? 0);
  const [startAp, setStartAp] = useState<'AM' | 'PM'>(initialReminder?.startAmPm ?? defaultSlot?.ap ?? 'AM');

  const [endH, setEndH] = useState(initialReminder?.endHour12 ?? defaultSlot?.h ?? 8);
  const [endM, setEndM] = useState(initialReminder?.endMinute ?? defaultSlot?.m ?? 0);
  const [endAp, setEndAp] = useState<'AM' | 'PM'>(initialReminder?.endAmPm ?? defaultSlot?.ap ?? 'AM');

  const [trigger, setTrigger] = useState<ReminderTriggerType>(initialReminder?.trigger ?? 'fixed');
  const [alert, setAlert] = useState<ReminderAlertType>(initialReminder?.alert ?? 'notification');
  const [durationMins, setDurationMins] = useState(initialReminder?.durationMinutes ?? 0);
  const [expandedSec, setExpandedSec] = useState<'trigger' | 'alert' | 'duration' | null>(null);

  const handleStartChange = useCallback(
    (h: number, m: number, ap: 'AM' | 'PM') => {
      setStartH(h);
      setStartM(m);
      setStartAp(ap);
      const computed = addMinutesToClock(h, m, ap, durationMins);
      setEndH(computed.hour12);
      setEndM(computed.minute);
      setEndAp(computed.ampm);
    },
    [durationMins]
  );

  const handleSelectDuration = useCallback(
    (mins: number) => {
      setDurationMins(mins);
      const computed = addMinutesToClock(startH, startM, startAp, mins);
      setEndH(computed.hour12);
      setEndM(computed.minute);
      setEndAp(computed.ampm);
    },
    [startH, startM, startAp]
  );

  const triggerTitle =
    REMINDER_TRIGGER_OPTIONS.find((t) => t.id === trigger)?.title || 'Fixed';
  const alertTitle =
    REMINDER_ALERT_OPTIONS.find((a) => a.id === alert)?.title || 'Notification';
  const durLabel =
    REMINDER_DURATION_OPTIONS.find((d) => d.minutes === durationMins)?.label || `${durationMins} min`;

  const isDuplicate = useMemo(
    () =>
      existingReminders.some(
        (r) =>
          r.id !== initialReminder?.id &&
          isSameReminderTime(r, {
            startHour12: startH,
            startMinute: startM,
            startAmPm: startAp,
            endHour12: endH,
            endMinute: endM,
            endAmPm: endAp,
          })
      ),
    [existingReminders, initialReminder?.id, startH, startM, startAp, endH, endM, endAp]
  );

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <GestureHandlerRootView style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <View style={styles.headerRow}>
            <View style={styles.iconSquare}>
              <CardPatternBackdrop />
              <Ionicons name="alarm-outline" size={21} color="#0F172A" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.sheetTitle}>Pick a time</Text>
              <Text style={styles.sheetSub}>Set when you want to be reminded</Text>
            </View>
            <Pressable onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={22} color="#475569" />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollBody}>
            {/* Dual Wheel Clock */}
            <View style={styles.dualDrumRow}>
              <TimeWheelColumnGroup
                hour12={startH}
                minute={startM}
                ampm={startAp}
                onChange={handleStartChange}
              />
              <Ionicons name="arrow-forward" size={16} color="#64748B" />
              <TimeWheelColumnGroup
                hour12={endH}
                minute={endM}
                ampm={endAp}
                onChange={(h, m, ap) => {
                  setEndH(h);
                  setEndM(m);
                  setEndAp(ap);
                }}
              />
            </View>

            {/* Accordion Config Box */}
            <View style={styles.accordionBox}>
              {/* Trigger */}
              <Pressable
                onPress={() => setExpandedSec((s) => (s === 'trigger' ? null : 'trigger'))}
                style={styles.accHeader}
              >
                <View style={[styles.accIconBox, { backgroundColor: accentTint }]}>
                  <Ionicons name="time-outline" size={19} color={accentPrimary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.accEyebrow}>TRIGGER</Text>
                  <Text style={styles.accVal}>{triggerTitle}</Text>
                </View>
                <Ionicons
                  name={expandedSec === 'trigger' ? 'chevron-up' : 'chevron-down'}
                  size={18}
                  color="#64748B"
                />
              </Pressable>

              {expandedSec === 'trigger' && (
                <View style={styles.accOptions}>
                  {REMINDER_TRIGGER_OPTIONS.map((opt) => {
                    const active = trigger === opt.id;
                    return (
                      <Pressable
                        key={opt.id}
                        onPress={() => setTrigger(opt.id)}
                        style={[
                          styles.accOptCard,
                          active && { backgroundColor: accentTint, borderColor: `${accentPrimary}44` },
                        ]}
                      >
                        <View style={[styles.optSq, active && { backgroundColor: `${accentPrimary}20` }]}>
                          <Ionicons name={opt.icon as any} size={17} color={active ? accentPrimary : '#475569'} />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.optTitle, active && { color: accentPrimary }]}>{opt.title}</Text>
                          <Text style={styles.optSub}>{opt.subtitle}</Text>
                        </View>
                        {active && <Ionicons name="checkmark" size={18} color={accentPrimary} />}
                      </Pressable>
                    );
                  })}
                </View>
              )}

              <View style={styles.accDivider} />

              {/* Alert */}
              <Pressable
                onPress={() => setExpandedSec((s) => (s === 'alert' ? null : 'alert'))}
                style={styles.accHeader}
              >
                <View style={[styles.accIconBox, { backgroundColor: accentTint }]}>
                  <Ionicons name="notifications-outline" size={19} color={accentPrimary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.accEyebrow}>ALERT</Text>
                  <Text style={styles.accVal}>{alertTitle}</Text>
                </View>
                <Ionicons
                  name={expandedSec === 'alert' ? 'chevron-up' : 'chevron-down'}
                  size={18}
                  color="#64748B"
                />
              </Pressable>

              {expandedSec === 'alert' && (
                <View style={styles.accOptions}>
                  {REMINDER_ALERT_OPTIONS.map((opt) => {
                    const active = alert === opt.id;
                    return (
                      <Pressable
                        key={opt.id}
                        onPress={() => setAlert(opt.id)}
                        style={[
                          styles.accOptCard,
                          active && { backgroundColor: accentTint, borderColor: `${accentPrimary}44` },
                        ]}
                      >
                        <View style={[styles.optSq, active && { backgroundColor: `${accentPrimary}20` }]}>
                          <Ionicons name={opt.icon as any} size={17} color={active ? accentPrimary : '#475569'} />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.optTitle, active && { color: accentPrimary }]}>{opt.title}</Text>
                          <Text style={styles.optSub}>{opt.subtitle}</Text>
                        </View>
                        {active && <Ionicons name="checkmark" size={18} color={accentPrimary} />}
                      </Pressable>
                    );
                  })}
                </View>
              )}

              <View style={styles.accDivider} />

              {/* Duration */}
              <Pressable
                onPress={() => setExpandedSec((s) => (s === 'duration' ? null : 'duration'))}
                style={styles.accHeader}
              >
                <View style={[styles.accIconBox, { backgroundColor: accentTint }]}>
                  <Ionicons name="hourglass-outline" size={19} color={accentPrimary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.accEyebrow}>DURATION</Text>
                  <Text style={styles.accVal}>{durLabel}</Text>
                </View>
                <Ionicons
                  name={expandedSec === 'duration' ? 'chevron-up' : 'chevron-down'}
                  size={18}
                  color="#64748B"
                />
              </Pressable>

              {expandedSec === 'duration' && (
                <View style={styles.durGrid}>
                  {REMINDER_DURATION_OPTIONS.map((opt) => {
                    const active = durationMins === opt.minutes;
                    return (
                      <Pressable
                        key={opt.label}
                        onPress={() => handleSelectDuration(opt.minutes)}
                        style={[
                          styles.durPill,
                          active && { backgroundColor: accentTint, borderColor: `${accentPrimary}44` },
                        ]}
                      >
                        <Text style={[styles.durTxt, active && { color: accentPrimary, fontWeight: '700' }]}>
                          {opt.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              )}
            </View>
          </ScrollView>

          {isDuplicate && (
            <View style={styles.dupBanner}>
              <Ionicons name="alert-circle-outline" size={16} color="#DC2626" />
              <Text style={styles.dupBannerTxt}>A reminder for this exact time already exists</Text>
            </View>
          )}

          <Pressable
            disabled={isDuplicate}
            onPress={() =>
              onSave({
                startHour12: startH,
                startMinute: startM,
                startAmPm: startAp,
                endHour12: endH,
                endMinute: endM,
                endAmPm: endAp,
                trigger,
                alert,
                durationMinutes: durationMins,
                contextLabel: trigger === 'fixed' ? 'Scheduled' : trigger === 'smart' ? 'Smart cue' : 'Conditional',
              })
            }
            style={[
              styles.primaryModalBtn,
              { backgroundColor: isDuplicate ? '#CBD5E1' : accentPrimary },
            ]}
          >
            <Text style={styles.primaryModalBtnTxt}>Set reminder</Text>
          </Pressable>
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
};

export const PickTimeModal: React.FC<PickTimeModalProps> = React.memo(({ visible, ...rest }) => {
  if (!visible) return null;
  return <PickTimeModalContent {...rest} />;
});

/* -------------------------------------------------------------------------- */
/* 2. Pick a Date Calendar Modal (Screenshot 6)                                */
/* -------------------------------------------------------------------------- */

interface PickDateModalProps {
  visible: boolean;
  selectedDate: Date;
  accentPrimary: string;
  onSelectDate: (d: Date) => void;
  onClose: () => void;
}

const PickDateModalContent: React.FC<Omit<PickDateModalProps, 'visible'>> = ({
  selectedDate,
  accentPrimary,
  onSelectDate,
  onClose,
}) => {
  const [cursorMonth, setCursorMonth] = useState<Date>(() => startOfMonth(selectedDate));

  const gridDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(cursorMonth), { weekStartsOn: 1 });
    const end = endOfWeek(endOfMonth(cursorMonth), { weekStartsOn: 1 });
    return eachDayOfInterval({ start, end });
  }, [cursorMonth]);

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <GestureHandlerRootView style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <View style={styles.headerRow}>
            <View style={styles.iconSquare}>
              <CardPatternBackdrop />
              <Ionicons name="calendar-outline" size={20} color="#0F172A" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.sheetTitle}>Pick a date</Text>
              <Text style={styles.sheetSub}>Tap any day to confirm</Text>
            </View>
            <Pressable onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={22} color="#475569" />
            </Pressable>
          </View>

          <View style={styles.calNavRow}>
            <Pressable onPress={() => setCursorMonth((m) => addMonths(m, -1))} hitSlop={10}>
              <Ionicons name="chevron-back" size={20} color="#0F172A" />
            </Pressable>
            <Text style={styles.calMonthTxt}>{format(cursorMonth, 'MMMM yyyy')}</Text>
            <Pressable onPress={() => setCursorMonth((m) => addMonths(m, 1))} hitSlop={10}>
              <Ionicons name="chevron-forward" size={20} color="#0F172A" />
            </Pressable>
          </View>

          <View style={styles.calGrid}>
            {gridDays.map((day) => {
              const inMonth = isSameMonth(day, cursorMonth);
              const selected = isSameDay(day, selectedDate);
              return (
                <Pressable
                  key={day.toISOString()}
                  onPress={() => onSelectDate(day)}
                  style={[
                    styles.calDayCell,
                    selected && { backgroundColor: accentPrimary },
                  ]}
                >
                  {!selected && <CardPatternBackdrop />}
                  <Text
                    style={[
                      styles.calDayTxt,
                      !inMonth && styles.calDayOutTxt,
                      selected && styles.calDaySelectedTxt,
                    ]}
                  >
                    {day.getDate()}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
};

export const PickDateModal: React.FC<PickDateModalProps> = React.memo(({ visible, ...rest }) => {
  if (!visible) return null;
  return <PickDateModalContent {...rest} />;
});

/* -------------------------------------------------------------------------- */
/* 3. Frequency & Who-Is-It-For & More Icons Modals (Screenshot 9)             */
/* -------------------------------------------------------------------------- */

export const FrequencyPickerModal: React.FC<{
  visible: boolean;
  frequencyType: FrequencyType;
  frequencyDays: number[];
  timeOfDay: TimeOfDay;
  accentPrimary: string;
  accentTint: string;
  onSelectFrequency: (f: FrequencyType) => void;
  onToggleCustomDay: (d: number) => void;
  onSelectTimeOfDay: (t: TimeOfDay) => void;
  onClose: () => void;
}> = React.memo(
  ({
    visible,
    frequencyType,
    frequencyDays,
    timeOfDay,
    accentPrimary,
    accentTint,
    onSelectFrequency,
    onToggleCustomDay,
    onSelectTimeOfDay,
    onClose,
  }) => {
    if (!visible) return null;

    const freqs: { id: FrequencyType; title: string; sub: string }[] = [
      { id: 'every_day', title: 'Every day', sub: 'Repeat 7 days a week' },
      { id: 'weekdays', title: 'Weekdays', sub: 'Repeat Monday to Friday' },
      { id: 'weekends', title: 'Weekends', sub: 'Saturday & Sunday' },
    ];
    const days = [
      { n: 1, l: 'M' }, { n: 2, l: 'T' }, { n: 3, l: 'W' }, { n: 4, l: 'T' },
      { n: 5, l: 'F' }, { n: 6, l: 'S' }, { n: 7, l: 'S' },
    ];
    const times: { id: TimeOfDay; label: string }[] = [
      { id: 'morning', label: 'Morning' },
      { id: 'afternoon', label: 'Afternoon' },
      { id: 'evening', label: 'Evening' },
      { id: 'anytime', label: 'Anytime' },
    ];

    return (
      <Modal visible transparent animationType="slide" onRequestClose={onClose}>
        <GestureHandlerRootView style={styles.overlay}>
          <Pressable style={styles.backdrop} onPress={onClose} />
          <View style={styles.sheet}>
            <View style={styles.handle} />
            <View style={styles.headerRow}>
              <View style={styles.iconSquare}>
                <CardPatternBackdrop />
                <Ionicons name="repeat-outline" size={20} color="#0F172A" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.sheetTitle}>Set frequency</Text>
                <Text style={styles.sheetSub}>Choose which days this habit repeats</Text>
              </View>
              <Pressable onPress={onClose} hitSlop={10}>
                <Ionicons name="close" size={22} color="#475569" />
              </Pressable>
            </View>

            <View style={{ gap: 10, marginTop: 14 }}>
              {freqs.map((f) => {
                const active = frequencyType === f.id;
                return (
                  <Pressable
                    key={f.id}
                    onPress={() => onSelectFrequency(f.id)}
                    style={[
                      styles.accOptCard,
                      active && { backgroundColor: accentTint, borderColor: `${accentPrimary}44` },
                    ]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.optTitle, active && { color: accentPrimary }]}>{f.title}</Text>
                      <Text style={styles.optSub}>{f.sub}</Text>
                    </View>
                    {active && <Ionicons name="checkmark-circle" size={20} color={accentPrimary} />}
                  </Pressable>
                );
              })}
            </View>

            <Text style={styles.subLabel}>Specific days</Text>
            <View style={styles.daysRow}>
              {days.map((d) => {
                const on = frequencyDays.includes(d.n);
                return (
                  <Pressable
                    key={d.n}
                    onPress={() => onToggleCustomDay(d.n)}
                    style={[styles.dayCircle, on && { backgroundColor: accentPrimary, borderColor: accentPrimary }]}
                  >
                    <Text style={[styles.dayTxt, on && { color: '#FFFFFF' }]}>{d.l}</Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={styles.subLabel}>Time of day</Text>
            <View style={styles.durGrid}>
              {times.map((t) => {
                const on = timeOfDay === t.id;
                return (
                  <Pressable
                    key={t.id}
                    onPress={() => onSelectTimeOfDay(t.id)}
                    style={[styles.durPill, on && { backgroundColor: accentTint, borderColor: `${accentPrimary}44` }]}
                  >
                    <Text style={[styles.durTxt, on && { color: accentPrimary, fontWeight: '700' }]}>{t.label}</Text>
                  </Pressable>
                );
              })}
            </View>

            <Pressable onPress={onClose} style={[styles.primaryModalBtn, { backgroundColor: accentPrimary, marginTop: 18 }]}>
              <Text style={styles.primaryModalBtnTxt}>Done</Text>
            </Pressable>
          </View>
        </GestureHandlerRootView>
      </Modal>
    );
  }
);

export const WhoIsItForModal: React.FC<{
  visible: boolean;
  onSelect: (who: 'Just me' | 'Friends & Family') => void;
  onClose: () => void;
}> = React.memo(({ visible, onSelect, onClose }) => {
  if (!visible) return null;

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <GestureHandlerRootView style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <View style={styles.headerRow}>
            <View style={styles.iconSquare}>
              <CardPatternBackdrop />
              <Ionicons name="people-outline" size={20} color="#0F172A" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.sheetTitle}>Who is it for</Text>
              <Text style={styles.sheetSub}>Solo is private</Text>
            </View>
            <Pressable onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={22} color="#475569" />
            </Pressable>
          </View>

          <View style={{ gap: 12, marginTop: 16, marginBottom: 8 }}>
            <Pressable onPress={() => onSelect('Just me')} style={styles.whoCard}>
              <CardPatternBackdrop />
              <Text style={styles.whoTitle}>Just me</Text>
              <Text style={styles.whoSub}>A personal commitment</Text>
            </Pressable>
            <Pressable onPress={() => onSelect('Friends & Family')} style={styles.whoCard}>
              <CardPatternBackdrop />
              <Text style={styles.whoTitle}>With others</Text>
              <Text style={styles.whoSub}>Invite code and leaderboard</Text>
            </Pressable>
          </View>
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
});

export const MoreIconsModal: React.FC<{
  visible: boolean;
  selectedIcon: string;
  accentColor: string;
  accentTint: string;
  onSelectIcon: (icon: string) => void;
  onClose: () => void;
}> = React.memo(({ visible, selectedIcon, accentColor, accentTint, onSelectIcon, onClose }) => {
  const { width: windowWidth } = useWindowDimensions();
  if (!visible) return null;
  const tileSize = Math.max(44, Math.floor((windowWidth - 36 - 50) / 6));

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <GestureHandlerRootView style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <View style={styles.headerRow}>
            <View style={styles.iconSquare}>
              <Ionicons name={selectedIcon as any} size={20} color={accentColor} style={styles.iconCenter} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.sheetTitle}>Choose icon</Text>
              <Text style={styles.sheetSub}>Pick the icon shown on your habit card</Text>
            </View>
            <Pressable onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={22} color="#475569" />
            </Pressable>
          </View>

          <View style={styles.moreIconsGrid}>
            {EXTRA_HABIT_ICONS.map((ic) => {
              const active = ic === selectedIcon;
              return (
                <Pressable
                  key={ic}
                  onPress={() => {
                    onSelectIcon(ic);
                    onClose();
                  }}
                  style={[
                    styles.moreIconTile,
                    { width: tileSize, height: tileSize },
                    active && { backgroundColor: accentTint, borderColor: `${accentColor}44` },
                  ]}
                >
                  <Ionicons name={ic as any} size={21} color={active ? accentColor : '#1E293B'} style={styles.iconCenter} />
                </Pressable>
              );
            })}
          </View>
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
});

/* -------------------------------------------------------------------------- */
/* 4. Interactive HSV + Hex Color Picker Modal (Screenshot 10)                */
/* -------------------------------------------------------------------------- */

interface PickColorProps {
  visible: boolean;
  initialColor: string;
  accentPrimary: string;
  onSelectColor: (hex: string) => void;
  onClose: () => void;
}

function hsvToHexWorklet(h: number, s: number, v: number): string {
  'worklet';
  const hue = ((h % 360) + 360) % 360;
  const sat = Math.max(0, Math.min(1, s));
  const val = Math.max(0, Math.min(1, v));
  const c = val * sat;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = val - c;
  let r = 0;
  let g = 0;
  let b = 0;
  if (hue < 60) { r = c; g = x; }
  else if (hue < 120) { r = x; g = c; }
  else if (hue < 180) { g = c; b = x; }
  else if (hue < 240) { g = x; b = c; }
  else if (hue < 300) { r = x; b = c; }
  else { r = c; b = x; }
  const toHex = (n: number) => {
    const valInt = Math.round((n + m) * 255);
    const hex = valInt.toString(16).toUpperCase();
    return hex.length < 2 ? `0${hex}` : hex;
  };
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

const PickColorContent: React.FC<Omit<PickColorProps, 'visible'>> = ({
  initialColor,
  accentPrimary,
  onSelectColor,
  onClose,
}) => {
  const initialHsv = useMemo(() => hexToHsv(initialColor) ?? { h: 162, s: 1, v: 0.78 }, [initialColor]);
  const [hexInput, setHexInput] = useState(() => initialColor.replace('#', '').toUpperCase());

  const hueSv = useSharedValue(initialHsv.h);
  const satSv = useSharedValue(initialHsv.s);
  const valSv = useSharedValue(initialHsv.v);
  const padWSv = useSharedValue(300);
  const padHSv = useSharedValue(188);
  const hueWSv = useSharedValue(300);

  const syncHexOnRelease = useCallback((h: number, s: number, v: number) => {
    setHexInput(hsvToHex(h, s, v).replace('#', ''));
  }, []);

  const svGesture = usePanGesture({
    minDistance: 0,
    shouldCancelWhenOutside: false,
    onBegin: (e) => {
      'worklet';
      satSv.value = Math.max(0, Math.min(1, e.x / Math.max(1, padWSv.value)));
      valSv.value = Math.max(0, Math.min(1, 1 - e.y / Math.max(1, padHSv.value)));
    },
    onUpdate: (e) => {
      'worklet';
      satSv.value = Math.max(0, Math.min(1, e.x / Math.max(1, padWSv.value)));
      valSv.value = Math.max(0, Math.min(1, 1 - e.y / Math.max(1, padHSv.value)));
    },
    onDeactivate: () => {
      'worklet';
      scheduleOnRN(syncHexOnRelease, hueSv.value, satSv.value, valSv.value);
    },
    onFinalize: () => {
      'worklet';
      scheduleOnRN(syncHexOnRelease, hueSv.value, satSv.value, valSv.value);
    },
  });

  const hueGesture = usePanGesture({
    minDistance: 0,
    shouldCancelWhenOutside: false,
    onBegin: (e) => {
      'worklet';
      hueSv.value = Math.max(0, Math.min(360, (e.x / Math.max(1, hueWSv.value)) * 360));
    },
    onUpdate: (e) => {
      'worklet';
      hueSv.value = Math.max(0, Math.min(360, (e.x / Math.max(1, hueWSv.value)) * 360));
    },
    onDeactivate: () => {
      'worklet';
      scheduleOnRN(syncHexOnRelease, hueSv.value, satSv.value, valSv.value);
    },
    onFinalize: () => {
      'worklet';
      scheduleOnRN(syncHexOnRelease, hueSv.value, satSv.value, valSv.value);
    },
  });

  const handlePadLayout = useCallback(
    (e: LayoutChangeEvent) => {
      const { width, height } = e.nativeEvent.layout;
      if (width > 0 && height > 0) {
        padWSv.value = width;
        padHSv.value = height;
      }
    },
    [padWSv, padHSv]
  );

  const handleHueLayout = useCallback(
    (e: LayoutChangeEvent) => {
      const { width } = e.nativeEvent.layout;
      if (width > 0) hueWSv.value = width;
    },
    [hueWSv]
  );

  const handleHexChange = (raw: string) => {
    const clean = raw.replace(/[^0-9A-Fa-f]/g, '').toUpperCase().slice(0, 6);
    setHexInput(clean);
    if (clean.length === 6) {
      const parsed = hexToHsv(clean);
      if (parsed) {
        hueSv.value = parsed.h;
        satSv.value = parsed.s;
        valSv.value = parsed.v;
      }
    }
  };

  const previewSqStyle = useAnimatedStyle(() => ({
    backgroundColor: hsvToHexWorklet(hueSv.value, satSv.value, valSv.value),
  }));

  const pureHueBgStyle = useAnimatedStyle(() => ({
    backgroundColor: hsvToHexWorklet(hueSv.value, 1, 1),
  }));

  const svKnobStyle = useAnimatedStyle(() => {
    const w = padWSv.value;
    const h = padHSv.value;
    const tx = Math.max(4, Math.min(w - 26, satSv.value * w - 11));
    const ty = Math.max(4, Math.min(h - 26, (1 - valSv.value) * h - 11));
    return {
      backgroundColor: hsvToHexWorklet(hueSv.value, satSv.value, valSv.value),
      transform: [{ translateX: tx }, { translateY: ty }],
    };
  });

  const hueThumbStyle = useAnimatedStyle(() => {
    const w = hueWSv.value;
    const tx = Math.max(2, Math.min(w - 28, (hueSv.value / 360) * w - 13));
    return {
      backgroundColor: hsvToHexWorklet(hueSv.value, 1, 1),
      transform: [{ translateX: tx }],
    };
  });

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <GestureHandlerRootView style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <View style={styles.headerRow}>
            <View style={styles.iconSquare}>
              <CardPatternBackdrop />
              <Ionicons name="color-wand-outline" size={20} color="#0F172A" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.sheetTitle}>Pick a color</Text>
              <Text style={styles.sheetSub}>Drag below or paste a hex code</Text>
            </View>
            <Animated.View style={[styles.colorPreviewSq, previewSqStyle]} />
          </View>

          <GestureDetector gesture={svGesture}>
            <View collapsable={false} onLayout={handlePadLayout} style={styles.svPadWrap}>
              <Animated.View style={[StyleSheet.absoluteFill, pureHueBgStyle]} />
              <LinearGradient
                colors={['#FFFFFF', 'rgba(255,255,255,0)']}
                start={{ x: 0, y: 0.5 }}
                end={{ x: 1, y: 0.5 }}
                style={StyleSheet.absoluteFill}
              />
              <LinearGradient
                colors={['rgba(0,0,0,0)', '#000000']}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
              <Animated.View pointerEvents="none" style={[styles.svKnob, svKnobStyle]} />
            </View>
          </GestureDetector>

          <GestureDetector gesture={hueGesture}>
            <View collapsable={false} onLayout={handleHueLayout} style={styles.hueTrackWrap}>
              <LinearGradient
                colors={['#FF0000', '#FFFF00', '#00FF00', '#00FFFF', '#0000FF', '#FF00FF', '#FF0000']}
                start={{ x: 0, y: 0.5 }}
                end={{ x: 1, y: 0.5 }}
                style={styles.hueGradient}
              />
              <Animated.View pointerEvents="none" style={[styles.hueThumb, hueThumbStyle]} />
            </View>
          </GestureDetector>

          <View style={styles.hexInputBox}>
            <CardPatternBackdrop />
            <Text style={styles.hexHash}>#</Text>
            <TextInput
              value={hexInput}
              onChangeText={handleHexChange}
              placeholder="00C896"
              placeholderTextColor="#94A3B8"
              autoCapitalize="characters"
              maxLength={6}
              style={styles.hexField}
            />
          </View>

          <View style={styles.colorActionRow}>
            <Pressable onPress={onClose} style={styles.colorCancelBtn}>
              <Text style={styles.colorCancelTxt}>Cancel</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                onSelectColor(hsvToHex(hueSv.value, satSv.value, valSv.value));
                onClose();
              }}
              style={[styles.colorSelectBtn, { backgroundColor: accentPrimary }]}
            >
              <Text style={styles.colorSelectTxt}>Select</Text>
            </Pressable>
          </View>
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
};

export const PickColorModal: React.FC<PickColorProps> = React.memo(({ visible, ...rest }) => {
  if (!visible) return null;
  return <PickColorContent {...rest} />;
});

/* -------------------------------------------------------------------------- */
/* 5. Aggregated Lazy Sheets Outlet                                           */
/* -------------------------------------------------------------------------- */

export const CreateHabitWizardSheets: React.FC<{
  wizard: ReturnType<typeof useCreateHabitWizard>;
  accentPrimary: string;
  accentTint: string;
}> = React.memo(({ wizard: w, accentPrimary, accentTint }) => (
  <>
    <AllPresetsModal
      visible={w.allPresetsVisible}
      onSelectPreset={w.handleSelectPreset}
      onClose={() => w.setAllPresetsVisible(false)}
    />
    <MeasuredInModal
      visible={w.measuredInVisible}
      currentUnit={w.unit}
      accentPrimary={accentPrimary}
      accentTint={accentTint}
      onSelectUnit={w.setUnit}
      onClose={() => w.setMeasuredInVisible(false)}
    />
    <PickTimeModal
      visible={w.pickTimeModalVisible}
      initialReminder={w.editingReminder}
      existingReminders={w.reminders}
      accentPrimary={accentPrimary}
      accentTint={accentTint}
      onSave={w.handleSaveReminder}
      onClose={() => w.setPickTimeModalVisible(false)}
    />
    <PickDateModal
      visible={w.pickDateTarget !== null}
      selectedDate={w.pickDateTarget === 'end' ? w.endDate || w.startDate : w.startDate}
      accentPrimary={accentPrimary}
      onSelectDate={w.handleConfirmPickedDate}
      onClose={() => w.setPickDateTarget(null)}
    />
    <FrequencyPickerModal
      visible={w.freqModalVisible}
      frequencyType={w.frequencyType}
      frequencyDays={w.frequencyDays}
      timeOfDay={w.timeOfDay}
      accentPrimary={accentPrimary}
      accentTint={accentTint}
      onSelectFrequency={w.handleSelectFrequency}
      onToggleCustomDay={w.handleToggleCustomDay}
      onSelectTimeOfDay={w.setTimeOfDay}
      onClose={() => w.setFreqModalVisible(false)}
    />
    <WhoIsItForModal
      visible={w.whoModalVisible}
      onSelect={w.handleSelectChallengeWho}
      onClose={() => w.setWhoModalVisible(false)}
    />
    <MoreIconsModal
      visible={w.moreIconsVisible}
      selectedIcon={w.selectedIcon}
      accentColor={w.habitColor}
      accentTint={`${w.habitColor}24`}
      onSelectIcon={w.setSelectedIcon}
      onClose={() => w.setMoreIconsVisible(false)}
    />
    <PickColorModal
      visible={w.colorPickerVisible}
      initialColor={w.habitColor}
      accentPrimary={accentPrimary}
      onSelectColor={w.setHabitColor}
      onClose={() => w.setColorPickerVisible(false)}
    />
  </>
));

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(15, 23, 42, 0.38)' },
  backdrop: { flex: 1 },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: '88%',
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 22,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginBottom: 14,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingBottom: 12 },
  iconSquare: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  sheetTitle: { fontSize: 17.5, fontWeight: '700', color: '#0F172A' },
  sheetSub: { fontSize: 13, color: '#64748B', marginTop: 1 },
  scrollBody: { paddingBottom: 16 },
  dualDrumRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
  },
  drumGroup: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  drumCol: { alignItems: 'center', gap: 7 },
  drumDim: { fontSize: 14, fontWeight: '500', color: '#94A3B8', minHeight: 18 },
  drumCenterPill: {
    width: 44,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  drumAmPmPill: {
    width: 46,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  drumActive: { fontSize: 16.5, fontWeight: '700', color: '#0F172A' },
  accordionBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E8ECF4',
    marginTop: 6,
    overflow: 'hidden',
  },
  accHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  accIconBox: { width: 40, height: 40, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  accEyebrow: { fontSize: 10.5, fontWeight: '700', letterSpacing: 0.7, color: '#64748B' },
  accVal: { fontSize: 15, fontWeight: '700', color: '#0F172A', marginTop: 1 },
  accDivider: { height: 1, backgroundColor: '#ECEFF6', marginHorizontal: 14 },
  accOptions: { paddingHorizontal: 12, paddingBottom: 12, gap: 8 },
  accOptCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E8F0',
    padding: 12,
  },
  optSq: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  optTitle: { fontSize: 14.5, fontWeight: '700', color: '#0F172A' },
  optSub: { fontSize: 12, color: '#64748B', marginTop: 1 },
  durGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 12, paddingBottom: 14 },
  durPill: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  durTxt: { fontSize: 13.5, fontWeight: '600', color: '#0F172A' },
  dupBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginTop: 4,
  },
  dupBannerTxt: { fontSize: 13, fontWeight: '600', color: '#DC2626' },
  primaryModalBtn: {
    height: 52,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  primaryModalBtnTxt: { fontSize: 15.5, fontWeight: '700', color: '#FFFFFF' },
  calNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 10,
  },
  calMonthTxt: { fontSize: 16, fontWeight: '700', color: '#0F172A' },
  calGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 6, paddingBottom: 8 },
  calDayCell: {
    width: '12.6%',
    aspectRatio: 1,
    borderRadius: 14,
    backgroundColor: '#F3F4F8',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  calDayTxt: { fontSize: 14.5, fontWeight: '600', color: '#0F172A' },
  calDayOutTxt: { color: '#94A3B8' },
  calDaySelectedTxt: { color: '#FFFFFF', fontWeight: '800' },
  subLabel: { fontSize: 12.5, fontWeight: '700', color: '#64748B', marginTop: 16, marginBottom: 8 },
  daysRow: { flexDirection: 'row', justifyContent: 'space-between' },
  dayCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayTxt: { fontSize: 13.5, fontWeight: '700', color: '#475569' },
  whoCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E5E8F0',
    padding: 16,
    overflow: 'hidden',
  },
  whoTitle: { fontSize: 15.5, fontWeight: '700', color: '#0F172A' },
  whoSub: { fontSize: 13, color: '#64748B', marginTop: 2 },
  moreIconsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    paddingTop: 12,
    paddingBottom: 12,
  },
  moreIconTile: {
    borderRadius: 14,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E5E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCenter: {
    textAlign: 'center',
    textAlignVertical: 'center',
    includeFontPadding: false,
    lineHeight: 22,
  },
  colorPreviewSq: { width: 42, height: 42, borderRadius: 13, borderWidth: 1, borderColor: '#E2E8F0' },
  svPadWrap: {
    height: 188,
    borderRadius: 18,
    overflow: 'hidden',
    position: 'relative',
    marginTop: 8,
  },
  svKnob: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
  },
  hueTrackWrap: {
    height: 28,
    marginTop: 18,
    justifyContent: 'center',
    position: 'relative',
  },
  hueGradient: { height: 22, borderRadius: 11 },
  hueThumb: {
    position: 'absolute',
    left: 0,
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  hexInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginTop: 16,
    overflow: 'hidden',
  },
  hexHash: { fontSize: 16, fontWeight: '700', color: '#64748B', marginRight: 8 },
  hexField: { flex: 1, fontSize: 16, fontWeight: '700', color: '#0F172A', padding: 0 },
  colorActionRow: { flexDirection: 'row', gap: 12, marginTop: 18 },
  colorCancelBtn: {
    flex: 1,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorCancelTxt: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  colorSelectBtn: {
    flex: 1,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorSelectTxt: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
});
