import { useCallback, useMemo, useState } from 'react';
import * as Haptics from 'expo-haptics';
import { format } from 'date-fns';
import { useHabitStore } from '../../habits/stores/habitStore';
import { habitRepository } from '../../../services/db/habitRepository';
import { useSettingsStore } from '../stores/settingsStore';

export type DataTableTab = 'habits' | 'logs' | 'notes' | 'history';
export type SortDirection = 'asc' | 'desc';

export interface YourDataRow {
  id: string;
  col1: string;
  col2: string;
  col3: string;
}

function formatByteSize(bytes: number): string {
  if (bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function approximateJsonBytes(items: unknown[]): number {
  if (items.length === 0) return 0;
  try {
    return JSON.stringify(items).length;
  } catch {
    return items.length * 120;
  }
}

function formatFrequencyGoal(type: string, target: number, unit: string): string {
  if (target > 1) return `>= ${target} ${unit || 'times'}`;
  if (type === 'every_day') return '—';
  return type;
}

function formatHabitTypeLabel(type: string, target: number): string {
  if (target > 1) return 'Counter';
  if (type === 'every_day') return 'Boolean';
  if (type === 'weekdays') return 'Weekdays';
  if (type === 'weekends') return 'Weekends';
  return 'Custom';
}

/**
 * Headless Hook: Your Data (On-Device SQLite Explorer)
 * Inspects real Habits, Logs, Notes, and History records with live search, sorting, and pagination.
 */
export function useYourDataScreen() {
  const accentColor = useSettingsStore((s) => s.accentColor);
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);
  const lastSyncedLabel = useSettingsStore((s) => s.lastSyncedLabel);
  const weeklyReflections = useSettingsStore((s) => s.weeklyReflections);
  const activeHabits = useHabitStore((s) => s.habits);
  const archivedHabits = useHabitStore((s) => s.archivedHabits);

  const [activeTab, setActiveTab] = useState<DataTableTab>('habits');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortCol, setSortCol] = useState<1 | 2 | 3>(1);
  const [sortDir, setSortDir] = useState<SortDirection>('asc');
  const [pageSize, setPageSize] = useState<number>(25);
  const [pageIdx, setPageIdx] = useState(0);

  const buzz = useCallback(() => {
    if (hapticsEnabled) void Haptics.selectionAsync();
  }, [hapticsEnabled]);

  const rawData = useMemo(() => {
    const allLogs = habitRepository.getLogsBetween('2000-01-01', '2099-12-31');
    const allHabitsMap = new Map<string, { title: string; unit: string }>();
    for (const h of activeHabits) allHabitsMap.set(h.id, { title: h.title, unit: h.unit });
    for (const h of archivedHabits) allHabitsMap.set(h.id, { title: h.title, unit: h.unit });

    const habitRows: YourDataRow[] = [...activeHabits, ...archivedHabits].map((h) => ({
      id: h.id,
      col1: h.title,
      col2: formatHabitTypeLabel(h.frequencyType, h.targetCount),
      col3: formatFrequencyGoal(h.frequencyType, h.targetCount, h.unit),
    }));

    const logRows: YourDataRow[] = [...allLogs]
      .sort((a, b) => b.date.localeCompare(a.date))
      .map((l) => {
        const meta = allHabitsMap.get(l.habitId);
        const valText =
          l.status === 'skipped'
            ? 'Skipped'
            : l.value > 1 || (meta?.unit && meta.unit !== 'time' && l.value > 0)
              ? `${l.value} ${meta?.unit || 'times'}`
              : l.status === 'completed'
                ? 'Done'
                : 'Pending';
        return {
          id: l.id,
          col1: l.date,
          col2: meta?.title ?? 'Habit',
          col3: valText,
        };
      });

    const noteRows: YourDataRow[] = [];
    for (const l of allLogs) {
      if (l.notes && l.notes.trim().length > 0) {
        const meta = allHabitsMap.get(l.habitId);
        noteRows.push({
          id: `note_${l.id}`,
          col1: l.date,
          col2: meta?.title ?? 'Habit note',
          col3: l.notes.trim(),
        });
      }
    }
    for (const [weekKey, txt] of Object.entries(weeklyReflections)) {
      if (txt && txt.trim().length > 0) {
        noteRows.push({
          id: `refl_${weekKey}`,
          col1: weekKey,
          col2: 'Weekly reflection',
          col3: txt.trim(),
        });
      }
    }
    noteRows.sort((a, b) => b.col1.localeCompare(a.col1));

    const historyRows: YourDataRow[] = archivedHabits.map((h) => ({
      id: `hist_${h.id}`,
      col1: h.createdAt ? format(new Date(h.createdAt), 'yyyy-MM-dd') : '—',
      col2: h.title,
      col3: 'Archived',
    }));

    const habitsBytes = approximateJsonBytes(habitRows);
    const logsBytes = approximateJsonBytes(logRows);
    const notesBytes = approximateJsonBytes(noteRows);
    const historyBytes = approximateJsonBytes(historyRows);
    const totalBytes = habitsBytes + logsBytes + notesBytes + historyBytes;
    const totalRecords =
      habitRows.length + logRows.length + noteRows.length + historyRows.length;

    return {
      rowsByTab: {
        habits: habitRows,
        logs: logRows,
        notes: noteRows,
        history: historyRows,
      } as Record<DataTableTab, YourDataRow[]>,
      tableStats: [
        { key: 'habits' as const, label: 'Habits', rows: habitRows.length, bytes: habitsBytes },
        { key: 'logs' as const, label: 'Logs', rows: logRows.length, bytes: logsBytes },
        { key: 'notes' as const, label: 'Notes', rows: noteRows.length, bytes: notesBytes },
        { key: 'history' as const, label: 'History', rows: historyRows.length, bytes: historyBytes },
      ],
      totalRecords,
      totalBytes,
      totalSizeLabel: formatByteSize(totalBytes),
    };
  }, [activeHabits, archivedHabits, weeklyReflections]);

  const selectTab = useCallback(
    (tab: DataTableTab) => {
      buzz();
      setActiveTab(tab);
      setPageIdx(0);
      setSortCol(1);
      setSortDir(tab === 'logs' ? 'desc' : 'asc');
    },
    [buzz]
  );

  const toggleSort = useCallback(
    (col: 1 | 2 | 3) => {
      buzz();
      if (sortCol === col) {
        setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
      } else {
        setSortCol(col);
        setSortDir('asc');
      }
      setPageIdx(0);
    },
    [buzz, sortCol]
  );

  const selectPageSize = useCallback(
    (size: number) => {
      buzz();
      setPageSize(size);
      setPageIdx(0);
    },
    [buzz]
  );

  const filteredAndSortedRows = useMemo(() => {
    const base = rawData.rowsByTab[activeTab] ?? [];
    const q = searchQuery.trim().toLowerCase();
    const filtered = q
      ? base.filter(
          (r) =>
            r.col1.toLowerCase().includes(q) ||
            r.col2.toLowerCase().includes(q) ||
            r.col3.toLowerCase().includes(q)
        )
      : base;

    const field = sortCol === 1 ? 'col1' : sortCol === 2 ? 'col2' : 'col3';
    return [...filtered].sort((a, b) => {
      const cmp = a[field].localeCompare(b[field]);
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [rawData.rowsByTab, activeTab, searchQuery, sortCol, sortDir]);

  const totalCount = filteredAndSortedRows.length;
  const maxPage = Math.max(0, Math.ceil(totalCount / pageSize) - 1);
  const safePageIdx = Math.min(pageIdx, maxPage);
  const startOffset = safePageIdx * pageSize;
  const pagedRows = filteredAndSortedRows.slice(startOffset, startOffset + pageSize);
  const rangeLabel =
    totalCount === 0
      ? '0 of 0'
      : `${startOffset + 1}–${Math.min(startOffset + pagedRows.length, totalCount)} of ${totalCount}`;

  const columns: [string, string, string] =
    activeTab === 'habits'
      ? ['Name', 'Type', 'Goal']
      : activeTab === 'logs'
        ? ['Date', 'Habit', 'Value']
        : activeTab === 'notes'
          ? ['Date', 'Source', 'Note']
          : ['Date', 'Habit', 'Status'];

  return {
    accentColor,
    syncText: lastSyncedLabel.toLowerCase().includes('just now') ? 'Synced just now' : 'Synced recently',
    tableStats: rawData.tableStats.map((t) => ({
      ...t,
      sizeLabel: formatByteSize(t.bytes),
      ratio: rawData.totalBytes > 0 ? t.bytes / rawData.totalBytes : 0,
    })),
    totalTables: 4,
    totalRecords: rawData.totalRecords,
    totalSizeLabel: rawData.totalSizeLabel,
    activeTab,
    selectTab,
    searchQuery,
    setSearchQuery: (v: string) => {
      setSearchQuery(v);
      setPageIdx(0);
    },
    columns,
    sortCol,
    sortDir,
    toggleSort,
    pagedRows,
    totalCount,
    rangeLabel,
    pageSize,
    selectPageSize,
    canPrevPage: safePageIdx > 0,
    canNextPage: safePageIdx < maxPage,
    prevPage: () => {
      buzz();
      setPageIdx((p) => Math.max(0, p - 1));
    },
    nextPage: () => {
      buzz();
      setPageIdx((p) => Math.min(maxPage, p + 1));
    },
  };
}
