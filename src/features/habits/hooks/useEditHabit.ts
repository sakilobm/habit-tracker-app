import { useState, useMemo, useCallback, startTransition } from 'react';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { addDays, differenceInCalendarDays, format, isSameDay, parseISO, startOfDay } from 'date-fns';
import { useHabitStore } from '../stores/habitStore';
import { ACCENT_PALETTES, useSettingsStore } from '../../settings/stores/settingsStore';
import { habitRepository } from '../../../services/db/habitRepository';
import {
  AutoTrackConfig,
  AutoTrackMode,
  FrequencyType,
  Habit,
  HabitComparator,
  HabitPriority,
  TimeOfDay,
} from '../../../types/habit';
import {
  DEFAULT_WIZARD_CATEGORIES,
  HabitReminderConfig,
  isSameReminderTime,
  WizardCategoryOption,
} from '../constants/habitCreationData';

const DEFAULT_REMINDER: HabitReminderConfig = {
  id: 'rem_default',
  startHour12: 7,
  startMinute: 0,
  startAmPm: 'AM',
  endHour12: 7,
  endMinute: 1,
  endAmPm: 'AM',
  trigger: 'fixed',
  alert: 'notification',
  durationMinutes: 1,
  contextLabel: 'Upon waking',
};

export type { AutoTrackMode };
export type EditTaskType = 'duration' | 'count' | 'yes_no';

function safeParseAutoTrack(jsonStr?: string): AutoTrackConfig {
  if (!jsonStr) return { mode: 'off' };
  try {
    const parsed = JSON.parse(jsonStr);
    if (parsed && typeof parsed === 'object' && parsed.mode) return parsed as AutoTrackConfig;
    return { mode: 'off' };
  } catch {
    return { mode: 'off' };
  }
}

function formatAutoTrackLabel(cfg: AutoTrackConfig): string {
  if (cfg.mode === 'health') {
    if (cfg.healthMetric === 'workout') return 'Workout';
    if (cfg.healthMetric === 'sleep') return 'Sleep';
    return 'Health';
  }
  if (cfg.mode === 'usage') return cfg.appName || 'App usage';
  if (cfg.mode === 'place') {
    const p = cfg.placeName?.trim() || 'Location';
    return cfg.radius ? `${p} · ${cfg.radius}m` : p;
  }
  return 'Off';
}

const DURATION_UNITS = new Set(['min', 'mins', 'minute', 'minutes', 'hr', 'hrs', 'hour', 'hours']);

function resolveTaskType(unit?: string): EditTaskType {
  const u = (unit || '').trim().toLowerCase();
  if (DURATION_UNITS.has(u)) return 'duration';
  if (u === 'day' || u === 'days') return 'yes_no';
  return 'count';
}

function safeParseDate(str: string | undefined, fallback: Date): Date {
  if (!str) return startOfDay(fallback);
  try {
    const parsed = str.includes('T') ? new Date(str) : parseISO(str);
    return Number.isNaN(parsed.getTime()) ? startOfDay(fallback) : startOfDay(parsed);
  } catch {
    return startOfDay(fallback);
  }
}

function safeParseReminders(jsonStr?: string): { enabled: boolean; items: HabitReminderConfig[] } {
  if (!jsonStr) return { enabled: false, items: [] };
  try {
    const arr = JSON.parse(jsonStr);
    if (Array.isArray(arr) && arr.length > 0) {
      return { enabled: true, items: arr };
    }
    return { enabled: false, items: [] };
  } catch {
    return { enabled: false, items: [] };
  }
}

/**
 * Headless Logic Hook: Dedicated Edit Habit Screen
 * Hydrates full habit attributes (Basics, Category, Priority, Target/Duration, Comparator,
 * Frequency, Start/End Dates, Reminders, Challenge link) and persists updates atomically.
 */
export function useEditHabit(habitId: string) {
  const router = useRouter();
  const habits = useHabitStore((s) => s.habits);
  const updateHabit = useHabitStore((s) => s.updateHabit);
  const accent = ACCENT_PALETTES[useSettingsStore((s) => s.accentColor)];
  const customCategories = useSettingsStore((s) => s.habitCategories);
  const habitChallenges = useSettingsStore((s) => s.habitChallenges);
  const updateSetting = useSettingsStore((s) => s.updateSetting);

  const habit = useMemo<Habit | null>(() => {
    const active = habits.find((h) => h.id === habitId);
    if (active) return active;
    return habitRepository.getAllHabits().find((h) => h.id === habitId) || null;
  }, [habits, habitId]);

  const parsedRem = useMemo(() => safeParseReminders(habit?.remindersJson), [habit?.remindersJson]);

  const [title, setTitle] = useState(() => habit?.title ?? '');
  const [description, setDescription] = useState(() => habit?.description ?? '');
  const [categoryId, setCategoryId] = useState(() => habit?.category ?? 'health');
  const [priority, setPriority] = useState<HabitPriority>(() => habit?.priority ?? 'medium');
  const [selectedIcon, setSelectedIcon] = useState(() => habit?.icon ?? 'sparkles-outline');
  const [habitColor, setHabitColor] = useState(() => habit?.color || accent.primary);

  const [targetValue, setTargetValue] = useState(() => habit?.targetCount ?? 5);
  const [unit, setUnit] = useState(() => habit?.unit ?? 'min');
  const [comparator, setComparator] = useState<HabitComparator>(() => habit?.comparator ?? 'at_least');
  const [autoTrackConfig, setAutoTrackConfig] = useState<AutoTrackConfig>(() =>
    safeParseAutoTrack(habit?.autoTrackJson)
  );
  const autoTrack = autoTrackConfig.mode;
  const autoTrackLabel = useMemo(() => formatAutoTrackLabel(autoTrackConfig), [autoTrackConfig]);

  const [frequencyType, setFrequencyType] = useState<FrequencyType>(
    () => habit?.frequencyType ?? 'every_day'
  );
  const [frequencyDays, setFrequencyDays] = useState<number[]>(
    () => habit?.frequencyDays ?? [1, 2, 3, 4, 5, 6, 7]
  );
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>(() => habit?.timeOfDay ?? 'anytime');

  const [startDate, setStartDate] = useState<Date>(() =>
    safeParseDate(habit?.startDate || habit?.createdAt, new Date())
  );
  const [endDateEnabled, setEndDateEnabled] = useState<boolean>(() => Boolean(habit?.endDate));
  const [endDate, setEndDate] = useState<Date | null>(() =>
    habit?.endDate ? safeParseDate(habit.endDate, addDays(new Date(), 30)) : null
  );

  const [remindersEnabled, setRemindersEnabled] = useState<boolean>(() => parsedRem.enabled);
  const [reminders, setReminders] = useState<HabitReminderConfig[]>(() => parsedRem.items);
  const [editingReminder, setEditingReminder] = useState<HabitReminderConfig | null>(null);

  // Sheet visibility state
  const [iconModalVisible, setIconModalVisible] = useState(false);
  const [colorModalVisible, setColorModalVisible] = useState(false);
  const [cmpModalVisible, setCmpModalVisible] = useState(false);
  const [freqModalVisible, setFreqModalVisible] = useState(false);
  const [pickDateTarget, setPickDateTarget] = useState<'start' | 'end' | null>(null);
  const [pickTimeModalVisible, setPickTimeModalVisible] = useState(false);
  const [createCategoryVisible, setCreateCategoryVisible] = useState(false);
  const [autoTrackModalVisible, setAutoTrackModalVisible] = useState(false);
  const [taskTypeModalVisible, setTaskTypeModalVisible] = useState(false);

  const categories = useMemo<WizardCategoryOption[]>(() => {
    const byName = new Set(DEFAULT_WIZARD_CATEGORIES.map((c) => c.name.toLowerCase()));
    const mappedCustom = customCategories
      .filter((c) => !byName.has(c.name.toLowerCase()))
      .map((c) => ({
        id: c.id,
        name: c.name,
        icon: c.icon || 'pricetag-outline',
        color: c.color || '#6366F1',
        bgTint: '#EEF2FF',
      }));
    return [...DEFAULT_WIZARD_CATEGORIES, ...mappedCustom];
  }, [customCategories]);

  const linkedChallenge = useMemo(
    () => habitChallenges.find((c) => c.status === 'active' && c.habitIds?.includes(habitId)) || null,
    [habitChallenges, habitId]
  );

  const taskType: EditTaskType = resolveTaskType(unit);
  const isDuration = taskType === 'duration';

  const startRelativeLabel = useMemo(() => {
    const today = startOfDay(new Date());
    const diff = differenceInCalendarDays(today, startOfDay(startDate));
    if (diff === 0) return 'Today';
    if (diff === 1) return 'Yesterday';
    if (diff > 1) return `${diff} days ago`;
    return format(startDate, 'MMM d, yyyy');
  }, [startDate]);

  const endDateLabel = useMemo(
    () => (endDate ? format(endDate, 'MMM d, yyyy') : 'Select deadline'),
    [endDate]
  );

  const frequencyMeta = useMemo(() => {
    if (frequencyType === 'weekdays') return { title: 'Weekdays', sub: 'Repeat Monday to Friday' };
    if (frequencyType === 'weekends') return { title: 'Weekends', sub: 'Saturday & Sunday' };
    if (frequencyType === 'custom') {
      return { title: 'Custom days', sub: `Repeat ${frequencyDays.length} days a week` };
    }
    return { title: 'Every day', sub: 'Repeat 7 days a week' };
  }, [frequencyType, frequencyDays.length]);

  const heroMetaSummary = useMemo(() => {
    const measureTxt = isDuration
      ? 'track duration'
      : unit === 'day'
        ? 'daily check-off'
        : `${targetValue} ${unit}`;
    const freqTxt =
      frequencyType === 'every_day'
        ? 'every day'
        : frequencyType === 'weekdays'
          ? 'weekdays'
          : frequencyType === 'weekends'
            ? 'weekends'
            : `${frequencyDays.length}d/wk`;
    const modeTxt = autoTrack === 'off' ? 'manual' : autoTrack;
    return { measureTxt, freqTxt, modeTxt };
  }, [isDuration, unit, targetValue, frequencyType, frequencyDays.length, autoTrack]);

  const handleBack = useCallback(() => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  }, [router]);

  const handleSaveChanges = useCallback(() => {
    const cleanTitle = title.trim();
    if (!cleanTitle || !habit) return;
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    updateHabit(habit.id, {
      title: cleanTitle,
      description,
      icon: selectedIcon,
      category: categoryId,
      timeOfDay,
      frequencyType,
      frequencyDays,
      targetCount: Math.max(1, targetValue),
      unit,
      color: habitColor,
      priority,
      comparator,
      startDate: format(startDate, 'yyyy-MM-dd'),
      endDate: endDateEnabled && endDate ? format(endDate, 'yyyy-MM-dd') : '',
      remindersJson: remindersEnabled ? JSON.stringify(reminders) : '[]',
      autoTrackJson: JSON.stringify(autoTrackConfig),
    });
    router.back();
  }, [
    title,
    habit,
    description,
    selectedIcon,
    categoryId,
    timeOfDay,
    frequencyType,
    frequencyDays,
    targetValue,
    unit,
    habitColor,
    priority,
    comparator,
    startDate,
    endDateEnabled,
    endDate,
    remindersEnabled,
    reminders,
    autoTrackConfig,
    updateHabit,
    router,
  ]);

  const handleSelectPriority = useCallback((p: HabitPriority) => {
    void Haptics.selectionAsync();
    setPriority(p);
  }, []);

  const handleSetDialMinutes = useCallback((mins: number) => {
    setTargetValue(Math.max(1, Math.min(720, Math.round(mins))));
  }, []);

  const handleChangeDurationDelta = useCallback((deltaMinutes: number) => {
    void Haptics.selectionAsync();
    setTargetValue((prev) => Math.max(1, Math.min(720, prev + deltaMinutes)));
  }, []);

  const handleStepCount = useCallback((delta: number) => {
    void Haptics.selectionAsync();
    setTargetValue((prev) => Math.max(1, prev + delta));
  }, []);

  const handleSelectTaskType = useCallback((nextType: EditTaskType) => {
    void Haptics.selectionAsync();
    if (nextType === 'duration') {
      setUnit('min');
      setTargetValue((prev) => (prev >= 5 ? prev : 5));
    } else if (nextType === 'yes_no') {
      setUnit('day');
      setTargetValue(1);
    } else {
      setUnit((prev) => (resolveTaskType(prev) === 'count' ? prev : 'times'));
      setTargetValue((prev) => Math.max(1, prev));
    }
    setTaskTypeModalVisible(false);
  }, []);

  const handleQuickCreateCategory = useCallback(
    (name: string) => {
      const clean = name.trim();
      if (!clean) return;
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      const id = clean.toLowerCase().replace(/[^a-z0-9]+/g, '_');
      updateSetting('habitCategories', [
        ...customCategories,
        { id, name: clean, icon: 'pricetag-outline', color: '#6366F1', bgTint: '#EEF2FF' },
      ]);
      setCategoryId(id);
      setCreateCategoryVisible(false);
    },
    [customCategories, updateSetting]
  );

  const handleSelectFrequency = useCallback((freq: FrequencyType) => {
    void Haptics.selectionAsync();
    setFrequencyType(freq);
    if (freq === 'every_day') setFrequencyDays([1, 2, 3, 4, 5, 6, 7]);
    else if (freq === 'weekdays') setFrequencyDays([1, 2, 3, 4, 5]);
    else if (freq === 'weekends') setFrequencyDays([6, 7]);
  }, []);

  const handleToggleCustomDay = useCallback((isoDay: number) => {
    void Haptics.selectionAsync();
    setFrequencyType('custom');
    setFrequencyDays((prev) => {
      const exists = prev.includes(isoDay);
      const next = exists ? prev.filter((d) => d !== isoDay) : [...prev, isoDay].sort((a, b) => a - b);
      return next.length > 0 ? next : [isoDay];
    });
  }, []);

  const handleConfirmPickedDate = useCallback(
    (picked: Date) => {
      void Haptics.selectionAsync();
      if (pickDateTarget === 'end') {
        setEndDate(startOfDay(picked));
        setEndDateEnabled(true);
      } else {
        setStartDate(startOfDay(picked));
      }
      setPickDateTarget(null);
    },
    [pickDateTarget]
  );

  const handleToggleEndDate = useCallback(
    (val: boolean) => {
      void Haptics.selectionAsync();
      setEndDateEnabled(val);
      if (val && !endDate) {
        setEndDate(addDays(startOfDay(new Date()), 30));
      }
    },
    [endDate]
  );

  const handleToggleReminders = useCallback((val: boolean) => {
    void Haptics.selectionAsync();
    setRemindersEnabled(val);
    if (val) {
      setReminders((prev) => (prev.length > 0 ? prev : [DEFAULT_REMINDER]));
    }
  }, []);

  const handleOpenNewReminder = useCallback(() => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setEditingReminder(null);
    setPickTimeModalVisible(true);
  }, []);

  const handleOpenEditReminder = useCallback((rem: HabitReminderConfig) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setEditingReminder(rem);
    setPickTimeModalVisible(true);
  }, []);

  const handleSaveReminder = useCallback(
    (draft: Omit<HabitReminderConfig, 'id'>) => {
      const dup = reminders.some((r) => r.id !== editingReminder?.id && isSameReminderTime(r, draft));
      if (dup) {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        return;
      }
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      if (editingReminder) {
        setReminders((prev) =>
          prev.map((r) => (r.id === editingReminder.id ? { ...draft, id: r.id } : r))
        );
      } else {
        setReminders((prev) => [...prev, { ...draft, id: `rem_${Date.now()}` }]);
      }
      setRemindersEnabled(true);
      setPickTimeModalVisible(false);
      setEditingReminder(null);
    },
    [reminders, editingReminder]
  );

  const handleDeleteReminder = useCallback((id: string) => {
    void Haptics.selectionAsync();
    setReminders((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const handleOpenChallenge = useCallback(() => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (linkedChallenge) {
      router.push({ pathname: '/settings/challenge-detail', params: { id: linkedChallenge.id } } as any);
    } else {
      router.push('/settings/challenges');
    }
  }, [linkedChallenge, router]);

  return {
    habit,
    accent,
    title,
    setTitle,
    description,
    setDescription,
    categoryId,
    setCategoryId,
    categories,
    priority,
    handleSelectPriority,
    selectedIcon,
    setSelectedIcon,
    habitColor,
    setHabitColor,
    taskType,
    isDuration,
    targetValue,
    unit,
    comparator,
    setComparator,
    autoTrack,
    autoTrackConfig,
    autoTrackLabel,
    setAutoTrackConfig,
    frequencyType,
    frequencyDays,
    timeOfDay,
    setTimeOfDay,
    frequencyMeta,
    startDate,
    startRelativeLabel,
    endDateEnabled,
    endDate,
    endDateLabel,
    remindersEnabled,
    reminders,
    editingReminder,
    linkedChallenge,
    heroMetaSummary,
    canSave: title.trim().length > 0 && Boolean(habit),

    // Sheet toggles
    iconModalVisible,
    setIconModalVisible,
    colorModalVisible,
    setColorModalVisible,
    cmpModalVisible,
    setCmpModalVisible,
    freqModalVisible,
    setFreqModalVisible,
    pickDateTarget,
    setPickDateTarget,
    pickTimeModalVisible,
    setPickTimeModalVisible,
    createCategoryVisible,
    setCreateCategoryVisible,
    autoTrackModalVisible,
    setAutoTrackModalVisible,
    taskTypeModalVisible,
    setTaskTypeModalVisible,

    // Handlers
    handleBack,
    handleSaveChanges,
    handleSetDialMinutes,
    handleChangeDurationDelta,
    handleStepCount,
    handleSelectTaskType,
    handleQuickCreateCategory,
    handleSelectFrequency,
    handleToggleCustomDay,
    handleConfirmPickedDate,
    handleToggleEndDate,
    handleToggleReminders,
    handleOpenNewReminder,
    handleOpenEditReminder,
    handleSaveReminder,
    handleDeleteReminder,
    handleOpenChallenge,
  };
}
