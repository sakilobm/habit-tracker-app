import { useCallback, useState } from 'react';
import { Share } from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { format, subDays } from 'date-fns';
import { APP_INFO } from '../../../constants/appConfig';
import { useHabitStore } from '../../habits/stores/habitStore';
import { habitRepository } from '../../../services/db/habitRepository';
import { useSettingsStore } from '../stores/settingsStore';

export type ExportFormatType = 'json' | 'csv';

/**
 * Headless Hook: Import & Export Data Screen
 * Handles navigation to Your Data explorer, JSON/CSV backup export with format warnings, and JSON restore.
 */
export function useImportExportScreen() {
  const router = useRouter();
  const accentColor = useSettingsStore((s) => s.accentColor);
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);

  const [fileFormat, setFileFormat] = useState<ExportFormatType>('json');
  const [importVisible, setImportVisible] = useState(false);
  const [importJsonText, setImportJsonText] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const buzz = useCallback(() => {
    if (hapticsEnabled) void Haptics.selectionAsync();
  }, [hapticsEnabled]);

  const openYourData = useCallback(() => {
    buzz();
    router.push('/settings/your-data');
  }, [buzz, router]);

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
          app: APP_INFO.name,
          version: APP_INFO.version,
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
        title: `${APP_INFO.name} Backup (${fileFormat.toUpperCase()})`,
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
      setStatusMessage(`Paste a valid ${APP_INFO.name} JSON backup first.`);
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
    openYourData,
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
