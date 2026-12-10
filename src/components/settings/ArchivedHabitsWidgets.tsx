import React from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { Text } from '../common/ThemedText';
import { Ionicons } from '@expo/vector-icons';
import { ACCENT_PALETTES, AccentColorKey } from '../../features/settings/stores/settingsStore';
import { Habit } from '../../types/habit';
import { BeautifulHabitIcon } from '../home/BeautifulHabitIcon';
import { CardPatternBackdrop } from '../home/CardPatternBackdrop';

/** Empty state matching Reference Archived Habits Screenshot */
export const ArchivedHabitsEmptyState: React.FC = React.memo(() => (
  <View style={styles.emptyWrap}>
    <View style={styles.emptyIconBox}>
      <Ionicons name="archive-outline" size={26} color="#1E293B" />
    </View>
    <Text style={styles.emptyTitle}>No archived habits</Text>
    <Text style={styles.emptySub}>
      Habits you archive will show up here so you can restore or delete them later.
    </Text>
  </View>
));

/** Populated Archived Habit Card with Restore & Delete controls */
export const ArchivedHabitCard: React.FC<{
  habit: Habit;
  accentColor: AccentColorKey;
  onRestore: (id: string) => void;
  onDelete: (id: string) => void;
}> = React.memo(({ habit, accentColor, onRestore, onDelete }) => {
  const accent = ACCENT_PALETTES[accentColor];

  return (
    <View style={styles.card}>
      <CardPatternBackdrop />
      <View style={styles.cardRow}>
        <BeautifulHabitIcon icon={habit.icon} title={habit.title} size={44} filled={false} />
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.title} numberOfLines={1}>
            {habit.title}
          </Text>
          {Boolean(habit.description) && (
            <Text style={styles.desc} numberOfLines={1}>
              {habit.description}
            </Text>
          )}
        </View>
      </View>

      <View style={styles.actionsRow}>
        <Pressable
          onPress={() => onRestore(habit.id)}
          style={({ pressed }) => [
            styles.restoreBtn,
            { backgroundColor: accent.tint },
            pressed && { opacity: 0.78 },
          ]}
        >
          <Ionicons name="arrow-undo-outline" size={16} color={accent.primary} />
          <Text style={[styles.restoreTxt, { color: accent.primary }]}>Restore</Text>
        </Pressable>

        <Pressable
          onPress={() => onDelete(habit.id)}
          style={({ pressed }) => [styles.deleteBtn, pressed && { opacity: 0.75 }]}
        >
          <Ionicons name="trash-outline" size={16} color="#DC2626" />
          <Text style={styles.deleteTxt}>Delete</Text>
        </Pressable>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  emptyIconBox: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: '#EFEFF4',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#0F172A', marginBottom: 8 },
  emptySub: { fontSize: 13.5, color: '#64748B', textAlign: 'center', lineHeight: 20 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#ECEFF6',
    borderBottomWidth: 2,
    borderBottomColor: '#E3E8F5',
    padding: 15,
    marginHorizontal: 16,
    marginTop: 14,
    overflow: 'hidden',
  },
  cardRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  title: { fontSize: 16, fontWeight: '700', color: '#0F172A' },
  desc: { fontSize: 13, color: '#64748B', marginTop: 2 },
  actionsRow: { flexDirection: 'row', gap: 10 },
  restoreBtn: {
    flex: 1,
    height: 40,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  restoreTxt: { fontSize: 14, fontWeight: '600' },
  deleteBtn: {
    flex: 1,
    height: 40,
    borderRadius: 14,
    backgroundColor: '#FEF2F2',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  deleteTxt: { fontSize: 14, fontWeight: '600', color: '#DC2626' },
});
