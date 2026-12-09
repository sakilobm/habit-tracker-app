import { useCallback, useMemo, useState } from 'react';
import { Share } from 'react-native';
import * as Haptics from 'expo-haptics';
import { format, subDays } from 'date-fns';
import { useHabitStore } from '../../habits/stores/habitStore';
import { habitRepository } from '../../../services/db/habitRepository';
import { useSettingsStore } from '../stores/settingsStore';

export type ExportFormatType = 'json' | 'csv';

/**
 * Headless Hook: Import & Export Data Screen
 * Handles live SQLite inspection, JSON/CSV backup export, and JSON backup import validation.
 */
export function useImportExportScreen() {
  const accentColor = useSettingsStore((s) => s.accentColor);
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);
  const habits = useHabitStore((s) => s.habits);
  const archivedHabits = useHabitStore((s) => s.archivedHabits);
  const categories = useSettingsStore((s) => s.habitCategories);
  const challenges = useSettingsStore((s) => s.habitChallenges);

  const [fileFormat, setFileFormat] = useState<ExportFormatType>('json');
  const [inspectorVisible, setInspectorVisible] = useState(false);
  const [importVisible, setImportVisible] = useState(false);
  const [importJsonText, setImportJsonText] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const buzz = useCallback(() => {
    if (hapticsEnabled) void Haptics.selectionAsync();
  }, [hapticsEnabled]);

  const dbSummary = useMemo(() => {
    const startStr = format(subDays(new Date(), 365), 'yyyy-MM-dd');
    const endStr = format(new Date(), 'yyyy-MM-dd');
    const logs = habitRepository.getLogsBetween(startStr, endStr);
    return {
      activeHabits: habits.length,
      archivedHabits: archivedHabits.length,
      recentLogs: logs.length,
      categories: categories.length,
      challenges: challenges.length,
    };
  }, [habits.length, archivedHabits.length, categories.length, challenges.length]);

  const selectFormat = useCallback(
    (next: ExportFormatType) => {
      buzz();
      setFileFormat(next);
      setStatusMessage(null);
    },
    [buzz]
  );

  const handleExportData = useCallback(async () => {
    if (hapticsEnabled) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const active = habitRepository.getAllHabits();
    const archived = habitRepository.getArchivedHabits();
    const logs = habitRepository.getLogsBetween(
      format(subDays(new Date(), 365), 'yyyy-MM-dd'),
      format(new Date(), 'yyyy-MM-dd')
    );

    let payload = '';
    if (fileFormat === 'json') {
      const s = useSettingsStore.getState();
      payload = JSON.stringify(
        {
          app: 'Routinr',
          version: '1.1.0',
          exportedAt: new Date().toISOString(),
          habits: [...active, ...archived],
          logs,
          categories: s.habitCategories,
          challenges: s.habitChallenges,
        },
        null,
        2
      );
    } else {
      const header = 'id,title,category,timeOfDay,frequencyType,targetCount,archived';
      const rows = [...active, ...archived].map(
        (h) =>
          `"${h.id}","${h.title.replace(/"/g, '""')}","${h.category}","${h.timeOfDay}","${h.frequencyType}",${h.targetCount},${Boolean(h.archived)}`
      );
      payload = [header, ...rows].join('\n');
    }

    try {
      await Share.share({
        title: `Routinr Backup (${fileFormat.toUpperCase()})`,
        message: payload,
      });
      setStatusMessage(`${fileFormat.toUpperCase()} backup ready to save or share.`);
    } catch {
      // Share cancelled
    }
  }, [fileFormat, hapticsEnabled]);

  const handleRestoreFromJson = useCallback(() => {
    const raw = importJsonText.trim();
    if (!raw) {
      setStatusMessage('Paste a valid Routinr JSON backup first.');
      return;
    }
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.habits)) {
        setStatusMessage('Invalid backup format: missing habits array.');
        return;
      }
      const existingIds = new Set(
        [...habitRepository.getAllHabits(), ...habitRepository.getArchivedHabits()].map((h) => h.id)
      );
      let importedCount = 0;
      for (const h of parsed.habits) {
        if (!h?.id || !h?.title || existingIds.has(h.id)) continue;
        habitRepository.insertHabit({
          id: String(h.id),
          title: String(h.title),
          description: String(h.description || ''),
          icon: String(h.icon || 'sparkles-outline'),
          category: String(h.category || 'mindfulness'),
          timeOfDay: h.timeOfDay || 'anytime',
          frequencyType: h.frequencyType || 'every_day',
          frequencyDays: Array.isArray(h.frequencyDays) ? h.frequencyDays : [1, 2, 3, 4, 5, 6, 7],
          targetCount: Number(h.targetCount) || 1,
          unit: String(h.unit || 'times'),
          createdAt: h.createdAt || new Date().toISOString(),
          archived: Boolean(h.archived),
        });
        importedCount += 1;
      }
      useHabitStore.getState().loadHabits();
      useHabitStore.getState().loadArchivedHabits();
      if (hapticsEnabled) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setImportVisible(false);
      setImportJsonText('');
      setStatusMessage(`Restored ${importedCount} new habit${importedCount === 1 ? '' : 's'} from backup.`);
    } catch {
      setStatusMessage('Could not parse JSON backup. Please check formatting.');
    }
  }, [importJsonText, hapticsEnabled]);

  return {
    accentColor,
    fileFormat,
    selectFormat,
    dbSummary,
    inspectorVisible,
    openInspector: () => {
      buzz();
      setInspectorVisible(true);
    },
    closeInspector: () => setInspectorVisible(false),
    importVisible,
    openImportModal: () => {
      buzz();
      setImportVisible(true);
    },
    closeImportModal: () => setImportVisible(false),
    importJsonText,
    setImportJsonText,
    statusMessage,
    handleExportData,
    handleRestoreFromJson,
  };
}
