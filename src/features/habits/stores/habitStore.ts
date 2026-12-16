import { create } from 'zustand';
import { format } from 'date-fns';
import {
  FrequencyType,
  Habit,
  HabitComparator,
  HabitLayoutMode,
  HabitPriority,
  HabitWithStatus,
  TimeOfDay,
} from '../../../types/habit';
import { habitRepository } from '../../../services/db/habitRepository';
import { initializeDatabase } from '../../../services/db/database';
import { seedInitialHabitsIfNeeded } from '../../../services/db/seedData';

export interface CreateHabitPayload {
  title: string;
  description: string;
  icon: string;
  category: string;
  timeOfDay: TimeOfDay;
  frequencyType: FrequencyType;
  frequencyDays: number[];
  targetCount: number;
  unit: string;
  color?: string;
  priority?: HabitPriority;
  comparator?: HabitComparator;
  startDate?: string;
  endDate?: string;
  remindersJson?: string;
  autoTrackJson?: string;
}

interface HabitStoreState {
  selectedDate: string;
  layoutMode: HabitLayoutMode;
  habits: HabitWithStatus[];
  archivedHabits: Habit[];
  activeHabitForSheet: HabitWithStatus | null;
  activeHabitForStatsId: string | null;
  isInitialized: boolean;

  // Actions
  initialize: () => Promise<void>;
  setLayoutMode: (mode: HabitLayoutMode) => void;
  setSelectedDate: (date: string) => void;
  loadHabits: () => void;
  loadArchivedHabits: () => void;
  toggleHabitStatus: (habitId: string) => void;
  toggleHabitDate: (habitId: string, dateStr: string) => void;
  skipHabit: (habitId: string) => void;
  archiveHabit: (habitId: string) => void;
  restoreHabit: (habitId: string) => void;
  deleteHabit: (habitId: string) => void;
  openHabitSheet: (habit: HabitWithStatus) => void;
  closeHabitSheet: () => void;
  setActiveHabitForStats: (habitId: string) => void;
  addHabit: (title: string, description: string, category: string, timeOfDay: 'morning' | 'afternoon' | 'evening' | 'anytime') => void;
  createHabit: (payload: CreateHabitPayload) => string;
  updateHabit: (habitId: string, payload: CreateHabitPayload) => void;
  addHabitNote: (habitId: string, note: string) => void;
}

export const useHabitStore = create<HabitStoreState>((set, get) => ({
  selectedDate: format(new Date(), 'yyyy-MM-dd'),
  layoutMode: 'list',
  habits: [],
  archivedHabits: [],
  activeHabitForSheet: null,
  activeHabitForStatsId: 'habit_notice_good_thing',
  isInitialized: false,

  initialize: async () => {
    if (get().isInitialized) return;
    await initializeDatabase();
    seedInitialHabitsIfNeeded();
    set({ isInitialized: true });
    get().loadHabits();
    get().loadArchivedHabits();
  },

  setLayoutMode: (mode) => set({ layoutMode: mode }),

  setSelectedDate: (date) => {
    set({ selectedDate: date });
    get().loadHabits();
    get().loadArchivedHabits();
  },

  loadHabits: () => {
    const { selectedDate } = get();
    const habits = habitRepository.getHabitsForDate(selectedDate);
    set({ habits });

    // Update active sheet item if currently open
    const currentActive = get().activeHabitForSheet;
    if (currentActive) {
      const refreshed = habits.find((h) => h.id === currentActive.id) || null;
      set({ activeHabitForSheet: refreshed });
    }
  },

  loadArchivedHabits: () => {
    const archivedHabits = habitRepository.getArchivedHabits();
    set({ archivedHabits });
  },

  toggleHabitStatus: (habitId) => {
    const { selectedDate, habits } = get();
    const habit = habits.find((h) => h.id === habitId);
    if (!habit) return;

    const nextStatus = habit.status === 'completed' ? 'pending' : 'completed';
    const nextValue = nextStatus === 'completed' ? habit.targetCount : 0;

    habitRepository.setHabitStatus(habitId, selectedDate, nextStatus, nextValue);
    get().loadHabits();
    get().loadArchivedHabits();
  },

  skipHabit: (habitId) => {
    const { selectedDate } = get();
    habitRepository.setHabitStatus(habitId, selectedDate, 'skipped', 0);
    get().loadHabits();
    set({ activeHabitForSheet: null });
  },

  archiveHabit: (habitId) => {
    habitRepository.setHabitArchived(habitId, true);
    get().loadHabits();
    get().loadArchivedHabits();
    set({ activeHabitForSheet: null });
  },

  restoreHabit: (habitId) => {
    habitRepository.setHabitArchived(habitId, false);
    get().loadHabits();
    get().loadArchivedHabits();
  },

  deleteHabit: (habitId) => {
    habitRepository.deleteHabit(habitId);
    get().loadHabits();
    get().loadArchivedHabits();
    set({ activeHabitForSheet: null });
  },

  openHabitSheet: (habit) => set({ activeHabitForSheet: habit }),

  closeHabitSheet: () => set({ activeHabitForSheet: null }),

  setActiveHabitForStats: (habitId) => set({ activeHabitForStatsId: habitId }),

  addHabit: (title, description, category, timeOfDay) => {
    const newHabit = {
      id: `habit_${Date.now()}`,
      title,
      description,
      icon: 'sparkles-outline',
      category,
      timeOfDay,
      frequencyType: 'every_day' as const,
      frequencyDays: [1, 2, 3, 4, 5, 6, 7],
      targetCount: 1,
      unit: 'day',
      createdAt: new Date().toISOString(),
    };
    habitRepository.insertHabit(newHabit);
    get().loadHabits();
    get().loadArchivedHabits();
    return newHabit.id;
  },

  createHabit: (payload) => {
    const newHabit: Habit = {
      id: `habit_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: payload.title.trim(),
      description: payload.description.trim(),
      icon: payload.icon || 'sparkles-outline',
      category: payload.category || 'health',
      timeOfDay: payload.timeOfDay || 'anytime',
      frequencyType: payload.frequencyType || 'every_day',
      frequencyDays:
        payload.frequencyDays.length > 0 ? payload.frequencyDays : [1, 2, 3, 4, 5, 6, 7],
      targetCount: Math.max(1, Math.round(payload.targetCount || 1)),
      unit: payload.unit || 'times',
      createdAt: new Date().toISOString(),
      color: payload.color,
      priority: payload.priority || 'medium',
      comparator: payload.comparator || 'at_least',
      startDate: payload.startDate,
      endDate: payload.endDate,
      remindersJson: payload.remindersJson,
      autoTrackJson: payload.autoTrackJson,
    };
    habitRepository.insertHabit(newHabit);
    get().loadHabits();
    get().loadArchivedHabits();
    return newHabit.id;
  },

  toggleHabitDate: (habitId, dateStr) => {
    const habit = get().habits.find((h) => h.id === habitId);
    const logs = habitRepository.getLogsBetween(dateStr, dateStr);
    const existing = logs.find((l) => l.habitId === habitId);
    const nextStatus = existing?.status === 'completed' ? 'pending' : 'completed';
    const nextValue = nextStatus === 'completed' ? (habit?.targetCount || 1) : 0;
    habitRepository.setHabitStatus(habitId, dateStr, nextStatus, nextValue);
    get().loadHabits();
  },

  updateHabit: (habitId, payload) => {
    const existing = get().habits.find((h) => h.id === habitId);
    const updatedHabit: Habit = {
      id: habitId,
      title: payload.title.trim(),
      description: payload.description.trim(),
      icon: payload.icon || existing?.icon || 'sparkles-outline',
      category: payload.category || existing?.category || 'health',
      timeOfDay: payload.timeOfDay || existing?.timeOfDay || 'anytime',
      frequencyType: payload.frequencyType || existing?.frequencyType || 'every_day',
      frequencyDays:
        payload.frequencyDays.length > 0 ? payload.frequencyDays : [1, 2, 3, 4, 5, 6, 7],
      targetCount: Math.max(1, Math.round(payload.targetCount || 1)),
      unit: payload.unit || existing?.unit || 'times',
      createdAt: existing?.createdAt || new Date().toISOString(),
      color: payload.color ?? existing?.color,
      priority: payload.priority ?? existing?.priority ?? 'medium',
      comparator: payload.comparator ?? existing?.comparator ?? 'at_least',
      startDate: payload.startDate !== undefined ? payload.startDate : existing?.startDate,
      endDate: payload.endDate !== undefined ? payload.endDate : existing?.endDate,
      remindersJson: payload.remindersJson !== undefined ? payload.remindersJson : existing?.remindersJson,
      autoTrackJson: payload.autoTrackJson !== undefined ? payload.autoTrackJson : existing?.autoTrackJson,
    };
    habitRepository.updateHabit(updatedHabit);
    get().loadHabits();
  },

  addHabitNote: (habitId, note) => {
    const { selectedDate, habits } = get();
    const habit = habits.find((h) => h.id === habitId);
    const status = habit?.status || 'pending';
    habitRepository.setHabitStatus(habitId, selectedDate, status, habit?.currentValue || 0, note);
    get().loadHabits();
    get().loadArchivedHabits();
  },
}));

