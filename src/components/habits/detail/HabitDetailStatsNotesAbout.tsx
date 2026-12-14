import React, { useMemo, useState } from 'react';
import {
  View,
  StyleSheet,
  Pressable,
  Modal,
  ScrollView,
  useWindowDimensions,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { format, isSameDay, parseISO, startOfDay } from 'date-fns';
import * as Haptics from 'expo-haptics';
import Svg, { Line } from 'react-native-svg';
import { Text, TextInput } from '../../common/ThemedText';
import { CardPatternBackdrop } from '../../home/CardPatternBackdrop';
import type { DetailNoteItem, useHabitDetail } from '../../../features/habits/hooks/useHabitDetail';
import {
  formatReminderClock,
  HabitReminderConfig,
} from '../../../features/habits/constants/habitCreationData';
import { PickDateModal, PickTimeModal } from '../CreateHabitPickers';
import { HabitLog } from '../../../types/habit';

const CHART_H = 148;

function fmtVal(val: number, unit: string): string {
  const u = (unit || '').trim().toLowerCase();
  const clean = Math.round(val);
  if (u === 'min' || u === 'mins' || u === 'minute' || u === 'minutes') {
    if (Math.abs(clean) < 60) return `${clean} min`;
    const sign = clean < 0 ? '-' : '';
    const abs = Math.abs(clean);
    const h = Math.floor(abs / 60);
    const m = abs % 60;
    return m === 0 ? `${sign}${h}h` : `${sign}${h}h ${m}m`;
  }
  return `${clean} ${unit || 'times'}`;
}

export interface StatBarPoint {
  dateStr: string;
  dateLabel: string;
  dayNumLabel: string;
  heightRatio: number;
  value: number;
}

interface StatsCardProps {
  statRangeLabel: string;
  statBars: StatBarPoint[];
  statAvgLineRatio: number;
  curDailyAvg: number;
  goalTarget: number;
  goalUnit: string;
  dailyAvgLabel: string;
  avgDeltaPct: number;
  bestDayValueLabel: string;
  bestDayDateLabel: string;
  totalValueLabel: string;
  daysOnGoal: number;
  statRangeDays: number;
  daysOnGoalPct: number;
  accentPrimary: string;
  accentTint: string;
  onCycleRange: () => void;
}

/**
 * Interactive Statistics Bar Chart + Dotted Average + Bar Selection Mode (Screenshot 4)
 */
export const HabitDetailStatisticsCard: React.FC<StatsCardProps> = React.memo(
  ({
    statRangeLabel,
    statBars,
    statAvgLineRatio,
    curDailyAvg,
    goalTarget,
    goalUnit,
    dailyAvgLabel,
    avgDeltaPct,
    bestDayValueLabel,
    bestDayDateLabel,
    totalValueLabel,
    daysOnGoal,
    statRangeDays,
    daysOnGoalPct,
    accentPrimary,
    accentTint,
    onCycleRange,
  }) => {
    const { width: windowWidth } = useWindowDimensions();
    const [selectedDateStr, setSelectedDateStr] = useState<string | null>(null);
    const chartWidth = windowWidth - 68;
    const avgY = Math.max(8, CHART_H - Math.max(0.08, statAvgLineRatio) * CHART_H);
    const barStride = Math.max(1, Math.floor(statBars.length / 10));

    const selectedDetail = useMemo(() => {
      if (!selectedDateStr) return null;
      const bar = statBars.find((b) => b.dateStr === selectedDateStr);
      if (!bar) return null;
      const nonZeroSorted = statBars
        .filter((b) => b.value > 0)
        .sort((a, b) => b.value - a.value);
      const rankIdx = nonZeroSorted.findIndex((b) => b.dateStr === bar.dateStr);
      const vsGoalPct = goalTarget > 0 ? Math.round(((bar.value - goalTarget) / goalTarget) * 100) : 0;
      const avgDiff = Math.round(bar.value - curDailyAvg);
      const vsAvgPct = curDailyAvg > 0 ? Math.round(((bar.value - curDailyAvg) / curDailyAvg) * 100) : 0;
      return {
        bar,
        vsGoalHit: bar.value >= goalTarget,
        vsGoalPct,
        avgDiffLabel: `${avgDiff >= 0 ? '+' : ''}${fmtVal(avgDiff, goalUnit)}`,
        vsAvgPct,
        rankText: rankIdx >= 0 ? `#${rankIdx + 1}` : '—',
        rankOf: nonZeroSorted.length,
      };
    }, [selectedDateStr, statBars, goalTarget, curDailyAvg, goalUnit]);

    return (
      <View style={styles.card}>
        <CardPatternBackdrop />
        <View style={styles.cardHeaderRow}>
          <Text style={styles.cardTitle}>Statistics</Text>
          {selectedDetail ? (
            <Pressable
              onPress={() => {
                void Haptics.selectionAsync();
                setSelectedDateStr(null);
              }}
              style={[styles.selDatePill, { backgroundColor: accentTint, borderColor: `${accentPrimary}40` }]}
            >
              <Text style={styles.selDatePillTxt}>{selectedDetail.bar.dateLabel}</Text>
              <Ionicons name="close" size={14} color="#0F172A" />
            </Pressable>
          ) : (
            <Pressable onPress={onCycleRange} style={styles.rangeBtn} hitSlop={8}>
              <Text style={styles.rangeTxt}>{statRangeLabel}</Text>
              <Ionicons name="pencil-outline" size={14} color="#64748B" />
            </Pressable>
          )}
        </View>

        <View style={styles.chartBox}>
          <Svg width={chartWidth} height={CHART_H} style={StyleSheet.absoluteFill} pointerEvents="none">
            <Line
              x1={0} y1={avgY} x2={chartWidth} y2={avgY}
              stroke="#CBD5E1" strokeWidth={1.4} strokeDasharray="4,4"
            />
          </Svg>

          <View style={styles.barsRow}>
            {statBars.map((b) => {
              const isSelected = selectedDateStr === b.dateStr;
              const isDimmed = Boolean(selectedDateStr) && !isSelected && b.value > 0;
              const barH = b.value > 0 ? Math.max(14, Math.round(b.heightRatio * (CHART_H - 12))) : 3;
              return (
                <Pressable
                  key={b.dateStr}
                  onPress={() => {
                    if (b.value <= 0) return;
                    void Haptics.selectionAsync();
                    setSelectedDateStr((prev) => (prev === b.dateStr ? null : b.dateStr));
                  }}
                  style={styles.barSlot}
                >
                  <View
                    style={[
                      styles.barFill,
                      {
                        height: barH,
                        backgroundColor: b.value > 0 ? accentPrimary : '#E2E8F0',
                        borderRadius: b.value > 0 ? 5 : 2,
                        opacity: isDimmed ? 0.35 : 1,
                        alignItems: 'center',
                      },
                    ]}
                  >
                    {isSelected && <View style={styles.barTopDot} />}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.axisRow}>
          {statBars.map((b, idx) => (
            <Text key={b.dateStr} style={styles.axisTxt}>
              {idx % barStride === 1 ? b.dayNumLabel : ''}
            </Text>
          ))}
        </View>

        {selectedDetail ? (
          <View style={styles.kpiGrid}>
            <View style={styles.kpiCell}>
              <Text style={styles.kpiKey}>Logged</Text>
              <Text style={styles.kpiVal}>{fmtVal(selectedDetail.bar.value, goalUnit)}</Text>
            </View>
            <View style={styles.kpiCell}>
              <View style={styles.kpiTop}>
                <Text style={styles.kpiKey}>vs goal</Text>
                <Text style={[styles.kpiDelta, { color: selectedDetail.vsGoalPct >= 0 ? '#16A34A' : '#DC2626' }]}>
                  {`${selectedDetail.vsGoalPct >= 0 ? '↗' : '↘'} ${Math.abs(selectedDetail.vsGoalPct)}%`}
                </Text>
              </View>
              <Text style={styles.kpiVal}>{selectedDetail.vsGoalHit ? 'Hit' : 'Missed'}</Text>
            </View>
            <View style={styles.kpiCell}>
              <View style={styles.kpiTop}>
                <Text style={styles.kpiKey}>vs average</Text>
                <Text style={[styles.kpiDelta, { color: selectedDetail.vsAvgPct >= 0 ? '#16A34A' : '#DC2626' }]}>
                  {`${selectedDetail.vsAvgPct >= 0 ? '↗' : '↘'} ${Math.abs(selectedDetail.vsAvgPct)}%`}
                </Text>
              </View>
              <Text style={styles.kpiVal}>{selectedDetail.avgDiffLabel}</Text>
            </View>
            <View style={styles.kpiCell}>
              <Text style={styles.kpiKey}>Rank</Text>
              <View style={styles.daysGoalRow}>
                <Text style={styles.kpiVal}>{selectedDetail.rankText}</Text>
                <Text style={styles.daysGoalSub}>{`of ${selectedDetail.rankOf}`}</Text>
              </View>
            </View>
          </View>
        ) : (
          <View style={styles.kpiGrid}>
            <View style={styles.kpiCell}>
              <View style={styles.kpiTop}>
                <Text style={styles.kpiKey}>Daily average</Text>
                <Text style={[styles.kpiDelta, { color: avgDeltaPct < 0 ? '#DC2626' : '#16A34A' }]}>
                  {avgDeltaPct === 0 ? '—' : `${avgDeltaPct > 0 ? '↗' : '↘'} ${Math.abs(avgDeltaPct)}%`}
                </Text>
              </View>
              <Text style={styles.kpiVal}>{dailyAvgLabel}</Text>
            </View>
            <View style={styles.kpiCell}>
              <View style={styles.kpiTop}>
                <Text style={styles.kpiKey}>Best day</Text>
                <Text style={styles.kpiMeta}>{bestDayDateLabel}</Text>
              </View>
              <Text style={styles.kpiVal}>{bestDayValueLabel}</Text>
            </View>
            <View style={styles.kpiCell}>
              <Text style={styles.kpiKey}>Total</Text>
              <Text style={styles.kpiVal}>{totalValueLabel}</Text>
            </View>
            <View style={styles.kpiCell}>
              <View style={styles.kpiTop}>
                <Text style={styles.kpiKey}>Days on goal</Text>
                <Text style={styles.kpiMeta}>{`— ${daysOnGoalPct}%`}</Text>
              </View>
              <View style={styles.daysGoalRow}>
                <Text style={styles.kpiVal}>{daysOnGoal}</Text>
                <Text style={styles.daysGoalSub}>{`of ${statRangeDays}`}</Text>
              </View>
            </View>
          </View>
        )}
      </View>
    );
  }
);

export const HabitDetailNotesCard: React.FC<{
  notes: DetailNoteItem[];
  accentTint: string;
  onAddNotePress: () => void;
}> = React.memo(({ notes, accentTint, onAddNotePress }) => (
  <View style={styles.card}>
    <CardPatternBackdrop />
    <View style={styles.cardHeaderRow}>
      <Text style={styles.cardTitle}>Notes</Text>
      <Pressable onPress={onAddNotePress} style={[styles.addNotePill, { backgroundColor: accentTint }]}>
        <Ionicons name="add" size={15} color="#0F172A" />
        <Text style={styles.addNoteTxt}>Add</Text>
      </Pressable>
    </View>
    {notes.length === 0 ? (
      <Text style={styles.emptyTxt}>Tap + Add to jot a quick reflection for today.</Text>
    ) : (
      <View style={{ gap: 14, marginTop: 12 }}>
        {notes.map((n) => (
          <View key={n.id}>
            <Text style={styles.noteDate}>{n.dateLabel}</Text>
            <View style={styles.noteRow}>
              <View style={styles.noteIconCircle}>
                <Ionicons name="document-text-outline" size={17} color="#0F172A" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.noteTitle}>{n.title}</Text>
                {n.body !== n.title && <Text style={styles.noteBody}>{n.body}</Text>}
              </View>
            </View>
          </View>
        ))}
      </View>
    )}
  </View>
));

export const HabitDetailAboutCard: React.FC<{
  startedLabel: string;
  remindersLabel: string;
  onEditSchedule: () => void;
  onOpenReminders: () => void;
  onOpenActivity: () => void;
}> = React.memo(({ startedLabel, remindersLabel, onEditSchedule, onOpenReminders, onOpenActivity }) => (
  <View style={styles.card}>
    <CardPatternBackdrop />
    <Text style={[styles.cardTitle, { marginBottom: 10 }]}>About</Text>
    <Pressable onPress={onEditSchedule} style={styles.aboutRow}>
      <View style={styles.aboutIconBox}>
        <Ionicons name="calendar-outline" size={18} color="#475569" />
      </View>
      <Text style={styles.aboutKey}>Started</Text>
      <Text style={styles.aboutVal}>{startedLabel}</Text>
      <Ionicons name="chevron-forward" size={16} color="#94A3B8" />
    </Pressable>
    <View style={styles.aboutDiv} />
    <Pressable onPress={onOpenReminders} style={styles.aboutRow}>
      <View style={styles.aboutIconBox}>
        <Ionicons name="notifications-outline" size={18} color="#475569" />
      </View>
      <Text style={styles.aboutKey}>Reminders</Text>
      <Text style={styles.aboutVal}>{remindersLabel}</Text>
      <Ionicons name="chevron-forward" size={16} color="#94A3B8" />
    </Pressable>
    <View style={styles.aboutDiv} />
    <Pressable onPress={onOpenActivity} style={styles.aboutRow}>
      <View style={styles.aboutIconBox}>
        <Ionicons name="time-outline" size={18} color="#475569" />
      </View>
      <Text style={styles.aboutKey}>Activity</Text>
      <Text style={styles.aboutValStrong}>See everything</Text>
      <Ionicons name="chevron-forward" size={16} color="#94A3B8" />
    </Pressable>
  </View>
));

export const HabitOptionsModal: React.FC<{
  visible: boolean;
  onClose: () => void;
  onShare: () => void;
  onOpenChallenge: () => void;
  onAutomate: () => void;
  onArchive: () => void;
  onDelete: () => void;
}> = React.memo(
  ({ visible, onClose, onShare, onOpenChallenge, onAutomate, onArchive, onDelete }) => {
    if (!visible) return null;
    const rows = [
      { id: 'share', icon: 'share-social-outline', label: 'Share', danger: false, onPress: onShare },
      { id: 'challenge', icon: 'trophy-outline', label: 'Open challenge', danger: false, onPress: onOpenChallenge },
      { id: 'automate', icon: 'git-branch-outline', label: 'Automate', danger: false, onPress: onAutomate },
      { id: 'archive', icon: 'archive-outline', label: 'Archive', danger: false, onPress: onArchive },
      { id: 'delete', icon: 'trash-outline', label: 'Delete habit', danger: true, onPress: onDelete },
    ];
    return (
      <Modal visible transparent animationType="slide" onRequestClose={onClose}>
        <View style={styles.modalOverlay}>
          <Pressable style={styles.backdrop} onPress={onClose} />
          <View style={styles.sheet}>
            <View style={styles.handle} />
            <View style={styles.sheetHead}>
              <View style={styles.sheetIconSq}>
                <CardPatternBackdrop />
                <Ionicons name="ellipsis-vertical" size={19} color="#0F172A" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.sheetTitle}>Habit options</Text>
                <Text style={styles.sheetSub}>Manage your habit</Text>
              </View>
              <Pressable onPress={onClose} hitSlop={10}>
                <Ionicons name="close" size={22} color="#475569" />
              </Pressable>
            </View>
            <View style={{ gap: 8, marginTop: 12 }}>
              {rows.map((r) => (
                <Pressable key={r.id} onPress={r.onPress} style={styles.optionRow}>
                  <View style={[styles.optIconSq, r.danger && { backgroundColor: '#FEF2F2' }]}>
                    <Ionicons name={r.icon as any} size={18} color={r.danger ? '#DC2626' : '#0F172A'} />
                  </View>
                  <Text style={[styles.optLabel, r.danger && { color: '#DC2626' }]}>{r.label}</Text>
                  <Ionicons name="chevron-forward" size={16} color="#94A3B8" />
                </Pressable>
              ))}
            </View>
          </View>
        </View>
      </Modal>
    );
  }
);

/** Add Note Bottom Sheet matching Screenshot 5 */
export const AddHabitNoteModal: React.FC<{
  visible: boolean;
  accentPrimary: string;
  onSave: (title: string, body: string, dateStr: string) => void;
  onClose: () => void;
}> = React.memo(({ visible, accentPrimary, onSave, onClose }) => {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [noteDate, setNoteDate] = useState<Date>(() => startOfDay(new Date()));
  const [datePickerOpen, setDatePickerOpen] = useState(false);

  if (!visible) return null;

  const isToday = isSameDay(noteDate, startOfDay(new Date()));
  const dateDisplay = isToday ? 'Today' : format(noteDate, 'EEE, MMM d');
  const canSave = body.trim().length > 0 || title.trim().length > 0;

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={styles.noteSheet}>
          <View style={styles.handle} />
          <View style={styles.sheetHead}>
            <View style={styles.sheetIconSq}>
              <CardPatternBackdrop />
              <Ionicons name="document-text-outline" size={20} color="#0F172A" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.sheetTitle}>Add Note</Text>
              <Text style={styles.sheetSub}>Capture your thoughts and progress</Text>
            </View>
          </View>
          <View style={styles.sheetDiv} />

          <Text style={styles.noteLbl}>TITLE (OPTIONAL)</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Give your note a title"
            placeholderTextColor="#94A3B8"
            style={styles.noteInputBox}
          />

          <Text style={[styles.noteLbl, { marginTop: 16 }]}>NOTE</Text>
          <TextInput
            value={body}
            onChangeText={setBody}
            placeholder="Write your note..."
            placeholderTextColor="#94A3B8"
            multiline
            textAlignVertical="top"
            style={[styles.noteInputBox, { minHeight: 112 }]}
          />

          <Pressable onPress={() => setDatePickerOpen(true)} style={styles.noteDateBox}>
            <Ionicons name="calendar-outline" size={18} color="#0F172A" />
            <Text style={styles.noteDateVal}>{dateDisplay}</Text>
            <Ionicons name="create-outline" size={18} color="#64748B" />
          </Pressable>

          <View style={styles.noteBtnRow}>
            <Pressable onPress={onClose} style={styles.noteCancelBtn}>
              <Text style={styles.noteCancelTxt}>Cancel</Text>
            </Pressable>
            <Pressable
              disabled={!canSave}
              onPress={() => {
                onSave(title, body, format(noteDate, 'yyyy-MM-dd'));
                setTitle('');
                setBody('');
              }}
              style={[styles.noteSaveBtn, { backgroundColor: accentPrimary, opacity: canSave ? 1 : 0.65 }]}
            >
              <Text style={styles.noteSaveTxt}>Save Note</Text>
            </Pressable>
          </View>
        </View>

        <PickDateModal
          visible={datePickerOpen}
          selectedDate={noteDate}
          accentPrimary={accentPrimary}
          onSelectDate={(d) => {
            setNoteDate(startOfDay(d));
            setDatePickerOpen(false);
          }}
          onClose={() => setDatePickerOpen(false)}
        />
      </KeyboardAvoidingView>
    </Modal>
  );
});

/** Habit Reminders Quick Sheet matching Screenshot 6 */
export const HabitRemindersModal: React.FC<{
  visible: boolean;
  habitTitle: string;
  reminders: HabitReminderConfig[];
  accentPrimary: string;
  accentTint: string;
  onAddPress: () => void;
  onDeleteReminder: (id: string) => void;
  onClose: () => void;
}> = React.memo(({ visible, habitTitle, reminders, accentPrimary, accentTint, onAddPress, onDeleteReminder, onClose }) => {
  if (!visible) return null;

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <View style={styles.sheetHead}>
            <View style={[styles.sheetIconSq, { backgroundColor: accentTint }]}>
              <Ionicons name="notifications-outline" size={21} color={accentPrimary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.sheetTitle}>Reminders</Text>
              <Text style={styles.sheetSub}>{habitTitle}</Text>
            </View>
          </View>

          {reminders.length === 0 ? (
            <Text style={styles.remEmptyCopy}>
              This habit has no reminders yet. Add a time and it will nudge you when it&apos;s due.
            </Text>
          ) : (
            <View style={{ gap: 10, marginVertical: 14 }}>
              {reminders.map((rem) => (
                <View key={rem.id} style={styles.remRow}>
                  <Ionicons name="alarm-outline" size={18} color={accentPrimary} />
                  <Text style={styles.remRowTime}>
                    {formatReminderClock(rem.startHour12, rem.startMinute, rem.startAmPm)} –{' '}
                    {formatReminderClock(rem.endHour12, rem.endMinute, rem.endAmPm)}
                  </Text>
                  <Pressable onPress={() => onDeleteReminder(rem.id)} hitSlop={8}>
                    <Ionicons name="trash-outline" size={17} color="#EF4444" />
                  </Pressable>
                </View>
              ))}
            </View>
          )}

          <Pressable onPress={onAddPress} style={[styles.remAddCta, { backgroundColor: accentPrimary }]}>
            <Text style={styles.remAddCtaTxt}>Add a reminder</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
});

/** Grouped Timeline Activity Sheet matching Screenshot 7 */
export const HabitActivityModal: React.FC<{
  visible: boolean;
  habitTitle: string;
  unit: string;
  startedDateStr?: string;
  logs: HabitLog[];
  accentPrimary: string;
  accentTint: string;
  onClose: () => void;
}> = React.memo(({ visible, habitTitle, unit, startedDateStr, logs, accentPrimary, accentTint, onClose }) => {
  const sections = useMemo(() => {
    const grouped: {
      dateStr: string;
      dateHeader: string;
      events: { id: string; kind: 'note' | 'log'; title: string; subtitle?: string; time: string }[];
    }[] = [];
    const byDate = new Map<string, (typeof grouped)[number]>();

    logs.forEach((l) => {
      let grp = byDate.get(l.date);
      if (!grp) {
        grp = { dateStr: l.date, dateHeader: format(parseISO(l.date), 'EEE, MMM d'), events: [] };
        byDate.set(l.date, grp);
        grouped.push(grp);
      }
      const timeLabel = l.createdAt ? format(new Date(l.createdAt), 'h:mm a') : '';
      if (l.notes && l.notes.trim().length > 0) {
        const lines = l.notes.trim().split('\n');
        const heading = lines.length > 1 ? lines[0] : lines[0].slice(0, 24);
        const body = lines.length > 1 ? lines.slice(1).join(' ') : undefined;
        grp.events.push({ id: `${l.id}_n`, kind: 'note', title: `Wrote “${heading}”`, subtitle: body, time: timeLabel });
      }
      if (l.status === 'completed') {
        grp.events.push({ id: `${l.id}_l`, kind: 'log', title: `Logged ${fmtVal(l.value || 1, unit)}`, time: timeLabel });
      }
    });
    return grouped;
  }, [logs, unit]);

  if (!visible) return null;

  const startHeader = startedDateStr
    ? format(new Date(startedDateStr.includes('T') ? startedDateStr : `${startedDateStr}T00:00:00`), 'EEE, MMM d')
    : format(new Date(), 'EEE, MMM d');

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={[styles.sheet, { maxHeight: '78%' }]}>
          <View style={styles.handle} />
          <View style={styles.sheetHead}>
            <View style={styles.sheetIconSq}>
              <Ionicons name="time-outline" size={20} color="#0F172A" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.sheetTitle}>Activity</Text>
              <Text style={styles.sheetSub}>{habitTitle}</Text>
            </View>
            <Pressable onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={22} color="#475569" />
            </Pressable>
          </View>

          <ScrollView style={{ marginTop: 8 }} showsVerticalScrollIndicator={false}>
            {sections.map((sec) => (
              <View key={sec.dateStr} style={{ marginBottom: 18 }}>
                <Text style={styles.actDayHead}>{sec.dateHeader}</Text>
                {sec.events.map((ev, i) => (
                  <View key={ev.id} style={styles.tlRow}>
                    <View style={styles.tlLeftCol}>
                      <View style={[styles.tlNodeCircle, ev.kind === 'log' && { backgroundColor: accentTint }]}>
                        <Ionicons
                          name={ev.kind === 'note' ? 'document-text-outline' : 'analytics-outline'}
                          size={15}
                          color={ev.kind === 'log' ? accentPrimary : '#334155'}
                        />
                      </View>
                      {i < sec.events.length - 1 && <View style={styles.tlConnector} />}
                    </View>
                    <View style={styles.tlBody}>
                      <Text style={styles.tlTitle}>{ev.title}</Text>
                      {Boolean(ev.subtitle) && <Text style={styles.tlSub}>{ev.subtitle}</Text>}
                    </View>
                    <Text style={styles.tlTime}>{ev.time}</Text>
                  </View>
                ))}
              </View>
            ))}

            <View style={{ marginBottom: 8 }}>
              <Text style={styles.actDayHead}>{startHeader}</Text>
              <View style={styles.tlRow}>
                <View style={styles.tlLeftCol}>
                  <View style={[styles.tlNodeCircle, { backgroundColor: accentTint }]}>
                    <Ionicons name="leaf-outline" size={15} color={accentPrimary} />
                  </View>
                </View>
                <View style={styles.tlBody}>
                  <Text style={styles.tlTitle}>Started the habit</Text>
                </View>
              </View>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
});

/** Aggregated Modal Outlet keeping HabitDetailScreen < 140 lines */
export const HabitDetailModals: React.FC<{
  d: ReturnType<typeof useHabitDetail>;
  habitTitle: string;
  unit: string;
  accentPrimary: string;
  accentTint: string;
}> = React.memo(({ d, habitTitle, unit, accentPrimary, accentTint }) => {
  const a = d.analytics;
  return (
    <>
      <HabitOptionsModal
        visible={d.optionsVisible} onClose={() => d.setOptionsVisible(false)}
        onShare={d.handleShareHabit} onOpenChallenge={() => d.handleOpenChallenge(a.challengeCard?.challenge.id)}
        onAutomate={() => { d.setOptionsVisible(false); d.handleEditHabit(); }}
        onArchive={d.handleArchiveHabit} onDelete={d.handleDeleteHabit}
      />
      <AddHabitNoteModal
        visible={d.noteModalVisible} accentPrimary={accentPrimary}
        onSave={d.handleSaveNote} onClose={() => d.setNoteModalVisible(false)}
      />
      <HabitActivityModal
        visible={d.activityModalVisible} habitTitle={habitTitle}
        unit={unit} startedDateStr={a.startedDateStr} logs={d.rawLogs}
        accentPrimary={accentPrimary} accentTint={accentTint}
        onClose={() => d.setActivityModalVisible(false)}
      />
      <HabitRemindersModal
        visible={d.remindersModalVisible} habitTitle={habitTitle}
        reminders={a.remindersList} accentPrimary={accentPrimary} accentTint={accentTint}
        onAddPress={() => { d.setRemindersModalVisible(false); d.setAddReminderModalVisible(true); }}
        onDeleteReminder={d.handleDeleteQuickReminder}
        onClose={() => d.setRemindersModalVisible(false)}
      />
      <PickTimeModal
        visible={d.addReminderModalVisible} initialReminder={null}
        existingReminders={a.remindersList} accentPrimary={accentPrimary} accentTint={accentTint}
        onSave={d.handleSaveQuickReminder} onClose={() => d.setAddReminderModalVisible(false)}
      />
    </>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#EAECEF',
    overflow: 'hidden',
  },
  cardHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardTitle: { fontSize: 17, fontWeight: '700', color: '#0F172A' },
  rangeBtn: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  rangeTxt: { fontSize: 13, fontWeight: '500', color: '#475569' },
  selDatePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
  },
  selDatePillTxt: { fontSize: 13, fontWeight: '600', color: '#0F172A' },
  chartBox: { height: CHART_H, marginTop: 18, justifyContent: 'flex-end', position: 'relative' },
  barsRow: { flexDirection: 'row', alignItems: 'flex-end', height: CHART_H, gap: 2 },
  barSlot: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%' },
  barFill: { width: '100%' },
  barTopDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FFFFFF',
    borderWidth: 2.5,
    borderColor: '#0F172A',
    marginTop: 1,
  },
  axisRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6, marginBottom: 16 },
  axisTxt: { flex: 1, textAlign: 'center', fontSize: 10.5, color: '#64748B' },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10 },
  kpiCell: {
    width: '48.2%',
    backgroundColor: '#FAFAFD',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#EEF0F6',
    padding: 12,
  },
  kpiTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  kpiKey: { fontSize: 12.5, color: '#64748B', fontWeight: '500', marginBottom: 4 },
  kpiDelta: { fontSize: 12, fontWeight: '700' },
  kpiMeta: { fontSize: 11.5, color: '#64748B' },
  kpiVal: { fontSize: 19, fontWeight: '800', color: '#0F172A' },
  daysGoalRow: { flexDirection: 'row', alignItems: 'baseline', gap: 5 },
  daysGoalSub: { fontSize: 13.5, color: '#64748B' },
  addNotePill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999 },
  addNoteTxt: { fontSize: 13, fontWeight: '700', color: '#0F172A' },
  emptyTxt: { fontSize: 13.5, color: '#64748B', marginTop: 10 },
  noteDate: { fontSize: 12.5, color: '#64748B', fontWeight: '600', marginBottom: 8 },
  noteRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  noteIconCircle: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#F1F5F9', alignItems: 'center', justifyContent: 'center' },
  noteTitle: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  noteBody: { fontSize: 13.5, color: '#64748B', marginTop: 2 },
  aboutRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  aboutIconBox: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#F1F5F9', alignItems: 'center', justifyContent: 'center' },
  aboutKey: { flex: 1, fontSize: 15, color: '#475569', fontWeight: '500' },
  aboutVal: { fontSize: 14.5, fontWeight: '700', color: '#0F172A' },
  aboutValStrong: { fontSize: 14.5, fontWeight: '800', color: '#0F172A' },
  aboutDiv: { height: 1, backgroundColor: '#F1F5F9', marginVertical: 2 },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(15,23,42,0.38)' },
  backdrop: { flex: 1 },
  sheet: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 18, paddingTop: 10, paddingBottom: 24 },
  noteSheet: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 18, paddingTop: 10, paddingBottom: 24 },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: '#CBD5E1', alignSelf: 'center', marginBottom: 14 },
  sheetHead: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingBottom: 12 },
  sheetIconSq: { width: 46, height: 46, borderRadius: 14, backgroundColor: '#F1F5F9', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  sheetTitle: { fontSize: 17.5, fontWeight: '700', color: '#0F172A' },
  sheetSub: { fontSize: 13, color: '#64748B' },
  sheetDiv: { height: 1, backgroundColor: '#F1F5F9', marginBottom: 14 },
  optionRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 9 },
  optIconSq: { width: 40, height: 40, borderRadius: 13, backgroundColor: '#F1F5F9', alignItems: 'center', justifyContent: 'center' },
  optLabel: { flex: 1, fontSize: 15.5, fontWeight: '600', color: '#0F172A' },
  noteLbl: { fontSize: 11.5, fontWeight: '700', letterSpacing: 0.6, color: '#64748B', marginBottom: 6 },
  noteInputBox: { backgroundColor: '#ECEDF3', borderRadius: 16, paddingHorizontal: 14, paddingVertical: 13, fontSize: 15, color: '#0F172A' },
  noteDateBox: { marginTop: 14, backgroundColor: '#ECEDF3', borderRadius: 16, paddingHorizontal: 14, paddingVertical: 13, flexDirection: 'row', alignItems: 'center', gap: 10 },
  noteDateVal: { flex: 1, fontSize: 15, fontWeight: '600', color: '#0F172A' },
  noteBtnRow: { flexDirection: 'row', gap: 12, marginTop: 18 },
  noteCancelBtn: { flex: 1, height: 48, borderRadius: 16, backgroundColor: '#F1F5F9', alignItems: 'center', justifyContent: 'center' },
  noteCancelTxt: { fontSize: 15, fontWeight: '600', color: '#0F172A' },
  noteSaveBtn: { flex: 1, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  noteSaveTxt: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
  remEmptyCopy: { fontSize: 14, lineHeight: 20, color: '#475569', marginTop: 6, marginBottom: 18 },
  remRow: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#F3F4F8', borderRadius: 14, padding: 12 },
  remRowTime: { flex: 1, fontSize: 14.5, fontWeight: '600', color: '#0F172A' },
  remAddCta: { height: 52, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginTop: 6 },
  remAddCtaTxt: { fontSize: 15.5, fontWeight: '700', color: '#FFFFFF' },
  actDayHead: { fontSize: 13.5, fontWeight: '600', color: '#64748B', marginBottom: 10 },
  tlRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, minHeight: 40 },
  tlLeftCol: { width: 32, alignItems: 'center' },
  tlNodeCircle: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#F1F5F9', alignItems: 'center', justifyContent: 'center' },
  tlConnector: { width: 1.5, height: 22, backgroundColor: '#E2E8F0', marginVertical: 2 },
  tlBody: { flex: 1, paddingTop: 5, paddingBottom: 10 },
  tlTitle: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  tlSub: { fontSize: 13.5, color: '#64748B', marginTop: 2 },
  tlTime: { fontSize: 12.5, color: '#94A3B8', paddingTop: 6 },
});
