import React, { useState } from 'react';
import { View, StyleSheet, Pressable, Modal, ScrollView, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Line } from 'react-native-svg';
import { Text, TextInput } from '../../common/ThemedText';
import { CardPatternBackdrop } from '../../home/CardPatternBackdrop';
import { DetailNoteItem } from '../../../features/habits/hooks/useHabitDetail';
import { HabitLog } from '../../../types/habit';

const CHART_H = 148;

interface StatsCardProps {
  statRangeLabel: string;
  statBars: { dateStr: string; dayNumLabel: string; heightRatio: number; value: number }[];
  statAvgLineRatio: number;
  dailyAvgLabel: string;
  avgDeltaPct: number;
  bestDayValueLabel: string;
  bestDayDateLabel: string;
  totalValueLabel: string;
  daysOnGoal: number;
  statRangeDays: number;
  daysOnGoalPct: number;
  accentPrimary: string;
  onCycleRange: () => void;
}

/**
 * Statistics Bar Chart + Dotted Average + 2x2 Summary KPIs (Screenshots 3-4).
 */
export const HabitDetailStatisticsCard: React.FC<StatsCardProps> = React.memo(
  ({
    statRangeLabel,
    statBars,
    statAvgLineRatio,
    dailyAvgLabel,
    avgDeltaPct,
    bestDayValueLabel,
    bestDayDateLabel,
    totalValueLabel,
    daysOnGoal,
    statRangeDays,
    daysOnGoalPct,
    accentPrimary,
    onCycleRange,
  }) => {
    const { width: windowWidth } = useWindowDimensions();
    const chartWidth = windowWidth - 68;
    const avgY = Math.max(8, CHART_H - Math.max(0.08, statAvgLineRatio) * CHART_H);
    const barStride = Math.max(1, Math.floor(statBars.length / 10));

    return (
      <View style={styles.card}>
        <CardPatternBackdrop />
        <View style={styles.cardHeaderRow}>
          <Text style={styles.cardTitle}>Statistics</Text>
          <Pressable onPress={onCycleRange} style={styles.rangeBtn} hitSlop={8}>
            <Text style={styles.rangeTxt}>{statRangeLabel}</Text>
            <Ionicons name="pencil-outline" size={14} color="#64748B" />
          </Pressable>
        </View>

        <View style={styles.chartBox}>
          <Svg width={chartWidth} height={CHART_H} style={StyleSheet.absoluteFill} pointerEvents="none">
            <Line
              x1={0}
              y1={avgY}
              x2={chartWidth}
              y2={avgY}
              stroke="#CBD5E1"
              strokeWidth={1.4}
              strokeDasharray="4,4"
            />
          </Svg>

          <View style={styles.barsRow}>
            {statBars.map((b) => {
              const barH = b.value > 0 ? Math.max(14, Math.round(b.heightRatio * (CHART_H - 10))) : 3;
              return (
                <View key={b.dateStr} style={styles.barSlot}>
                  <View
                    style={[
                      styles.barFill,
                      {
                        height: barH,
                        backgroundColor: b.value > 0 ? accentPrimary : '#E2E8F0',
                        borderRadius: b.value > 0 ? 5 : 2,
                      },
                    ]}
                  />
                </View>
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

        {/* 2x2 Metrics */}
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
  onOpenActivity: () => void;
}> = React.memo(({ startedLabel, remindersLabel, onEditSchedule, onOpenActivity }) => (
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

    <Pressable onPress={onEditSchedule} style={styles.aboutRow}>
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

/* -------------------------------------------------------------------------- */
/* Modals: Habit Options (Screenshot 5), Add Note, Activity Log               */
/* -------------------------------------------------------------------------- */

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

export const AddHabitNoteModal: React.FC<{
  visible: boolean;
  accentPrimary: string;
  onSave: (title: string, body: string) => void;
  onClose: () => void;
}> = React.memo(({ visible, accentPrimary, onSave, onClose }) => {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  if (!visible) return null;

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.centerOverlay}>
        <View style={styles.noteDialog}>
          <Text style={styles.sheetTitle}>Add Note</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Heading (optional)"
            placeholderTextColor="#94A3B8"
            style={styles.noteField}
          />
          <TextInput
            value={body}
            onChangeText={setBody}
            placeholder="Write how today's check-in felt..."
            placeholderTextColor="#94A3B8"
            multiline
            textAlignVertical="top"
            style={[styles.noteField, { minHeight: 92, marginTop: 10 }]}
          />
          <View style={styles.dialogActions}>
            <Pressable onPress={onClose} style={styles.dialogCancel}>
              <Text style={styles.dialogCancelTxt}>Cancel</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                onSave(title, body);
                setTitle('');
                setBody('');
              }}
              style={[styles.dialogSave, { backgroundColor: accentPrimary }]}
            >
              <Text style={styles.dialogSaveTxt}>Save</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
});

export const HabitActivityModal: React.FC<{
  visible: boolean;
  logs: HabitLog[];
  onClose: () => void;
}> = React.memo(({ visible, logs, onClose }) => {
  if (!visible) return null;

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <View style={styles.sheetHead}>
            <View style={styles.sheetIconSq}>
              <Ionicons name="time-outline" size={20} color="#0F172A" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.sheetTitle}>Activity</Text>
              <Text style={styles.sheetSub}>{`${logs.length} recorded entries`}</Text>
            </View>
            <Pressable onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={22} color="#475569" />
            </Pressable>
          </View>

          <ScrollView style={{ maxHeight: 340, marginTop: 12 }} showsVerticalScrollIndicator={false}>
            {logs.length === 0 ? (
              <Text style={styles.emptyTxt}>No check-ins logged yet.</Text>
            ) : (
              logs.slice(0, 30).map((l) => (
                <View key={l.id} style={styles.actRow}>
                  <Text style={styles.actDate}>{l.date}</Text>
                  <Text style={[styles.actStatus, l.status === 'completed' && { color: '#16A34A' }]}>
                    {l.status === 'completed' ? `Done (${l.value})` : l.status}
                  </Text>
                </View>
              ))
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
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
  chartBox: { height: CHART_H, marginTop: 18, justifyContent: 'flex-end', position: 'relative' },
  barsRow: { flexDirection: 'row', alignItems: 'flex-end', height: CHART_H, gap: 2 },
  barSlot: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%' },
  barFill: { width: '100%' },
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
  kpiKey: { fontSize: 12.5, color: '#64748B', fontWeight: '500' },
  kpiDelta: { fontSize: 12, fontWeight: '700' },
  kpiMeta: { fontSize: 11.5, color: '#64748B' },
  kpiVal: { fontSize: 19, fontWeight: '800', color: '#0F172A' },
  daysGoalRow: { flexDirection: 'row', alignItems: 'baseline', gap: 5 },
  daysGoalSub: { fontSize: 13.5, color: '#64748B' },
  addNotePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
  },
  addNoteTxt: { fontSize: 13, fontWeight: '700', color: '#0F172A' },
  emptyTxt: { fontSize: 13.5, color: '#64748B', marginTop: 10 },
  noteDate: { fontSize: 12.5, color: '#64748B', fontWeight: '600', marginBottom: 8 },
  noteRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  noteIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  noteTitle: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  noteBody: { fontSize: 13.5, color: '#64748B', marginTop: 2 },
  aboutRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  aboutIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  aboutKey: { flex: 1, fontSize: 15, color: '#475569', fontWeight: '500' },
  aboutVal: { fontSize: 14.5, fontWeight: '700', color: '#0F172A' },
  aboutValStrong: { fontSize: 14.5, fontWeight: '800', color: '#0F172A' },
  aboutDiv: { height: 1, backgroundColor: '#F1F5F9', marginVertical: 2 },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(15,23,42,0.38)' },
  backdrop: { flex: 1 },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 24,
  },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: '#CBD5E1', alignSelf: 'center', marginBottom: 14 },
  sheetHead: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingBottom: 12 },
  sheetIconSq: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  sheetTitle: { fontSize: 17.5, fontWeight: '700', color: '#0F172A' },
  sheetSub: { fontSize: 13, color: '#64748B' },
  optionRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 9 },
  optIconSq: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  optLabel: { flex: 1, fontSize: 15.5, fontWeight: '600', color: '#0F172A' },
  centerOverlay: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: 'rgba(15,23,42,0.4)',
  },
  noteDialog: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 20 },
  noteField: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14.5,
    color: '#0F172A',
    marginTop: 12,
  },
  dialogActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 16 },
  dialogCancel: { paddingHorizontal: 16, paddingVertical: 10 },
  dialogCancelTxt: { fontSize: 14.5, fontWeight: '600', color: '#64748B' },
  dialogSave: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 12 },
  dialogSaveTxt: { fontSize: 14.5, fontWeight: '700', color: '#FFFFFF' },
  actRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  actDate: { fontSize: 14, fontWeight: '600', color: '#0F172A' },
  actStatus: { fontSize: 13.5, fontWeight: '600', color: '#64748B', textTransform: 'capitalize' },
});
