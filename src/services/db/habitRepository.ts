import { getDatabase } from './database';
import {
  Habit,
  HabitComparator,
  HabitLog,
  HabitLogStatus,
  HabitPriority,
  HabitWithStatus,
  HabitStatistics,
} from '../../types/habit';
import { format, subDays } from 'date-fns';

function mapHabitRow(row: any, forceArchived?: boolean): Habit {
  return {
    id: row.id,
    title: row.title,
    description: row.description || '',
    icon: row.icon || 'sparkles',
    category: row.category || 'general',
    timeOfDay: row.time_of_day,
    frequencyType: row.frequency_type,
    frequencyDays: row.frequency_days ? row.frequency_days.split(',').map(Number) : [1, 2, 3, 4, 5, 6, 7],
    targetCount: row.target_count || 1,
    unit: row.unit || 'times',
    createdAt: row.created_at,
    archived: forceArchived !== undefined ? forceArchived : Boolean(row.archived),
    color: row.color || undefined,
    priority: (row.priority as HabitPriority) || 'medium',
    comparator: (row.comparator as HabitComparator) || 'at_least',
    startDate: row.start_date || undefined,
    endDate: row.end_date || undefined,
    remindersJson: row.reminders_json || undefined,
    autoTrackJson: row.auto_track_json || undefined,
  };
}

/**
 * SQLite Repository for Habits and Daily Logs
 */

export const habitRepository = {
  /**
   * Fetch all active habits
   */
  getAllHabits(): Habit[] {
    const db = getDatabase();
    const rows = db.getAllSync<any>(
      `SELECT * FROM habits WHERE archived = 0 ORDER BY created_at ASC`
    );

    return rows.map((row) => mapHabitRow(row));
  },

  /**
   * Fetch all archived habits
   */
  getArchivedHabits(): Habit[] {
    const db = getDatabase();
    const rows = db.getAllSync<any>(
      `SELECT * FROM habits WHERE archived = 1 ORDER BY created_at DESC`
    );

    return rows.map((row) => mapHabitRow(row, true));
  },

  /**
   * Archive or restore a habit
   */
  setHabitArchived(habitId: string, archived: boolean): void {
    const db = getDatabase();
    db.runSync(`UPDATE habits SET archived = ? WHERE id = ?`, [archived ? 1 : 0, habitId]);
  },

  /**
   * Fetch habits with daily status for a specific date (YYYY-MM-DD).
   * Batches all habit_logs aggregates in one SQLite pass (no N+1 per-habit queries).
   */
  getHabitsForDate(dateStr: string): HabitWithStatus[] {
    const habits = this.getAllHabits();
    const db = getDatabase();

    const dateLogs = db.getAllSync<{ habit_id: string; status: string; value: number }>(
      `SELECT habit_id, status, value FROM habit_logs WHERE date = ?`,
      [dateStr]
    );
    const aggRows = db.getAllSync<{
      habit_id: string;
      total_count: number;
      done_count: number;
    }>(
      `SELECT habit_id, COUNT(*) AS total_count, SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS done_count FROM habit_logs GROUP BY habit_id`
    );

    const logMap = new Map<string, { status: string; value: number }>();
    for (let i = 0; i < dateLogs.length; i++) {
      logMap.set(dateLogs[i].habit_id, dateLogs[i]);
    }

    const aggMap = new Map<string, { totalCount: number; doneCount: number }>();
    for (let i = 0; i < aggRows.length; i++) {
      aggMap.set(aggRows[i].habit_id, {
        totalCount: aggRows[i].total_count || 0,
        doneCount: aggRows[i].done_count || 0,
      });
    }

    return habits.map((habit) => {
      const log = logMap.get(habit.id);
      const status: HabitLogStatus = (log?.status as HabitLogStatus) || 'pending';
      const currentValue = log?.value ?? 0;
      const agg = aggMap.get(habit.id);
      const daysDone = agg?.doneCount ?? 0;
      const totalDays = Math.max(agg?.totalCount ?? 0, 1);
      const streak = daysDone > 0 ? Math.min(daysDone, 1) : 0;
      const bestStreak = Math.max(streak, 1);
      const consistencyPercentage = Math.round((daysDone / totalDays) * 100) || 100;

      return {
        ...habit,
        status,
        currentValue,
        isCompleted: status === 'completed',
        isSkipped: status === 'skipped',
        currentStreak: streak,
        bestStreak,
        totalDays,
        daysCompleted: daysDone,
        consistencyPercentage,
      };
    });
  },

  /**
   * Insert a new habit
   */
  insertHabit(habit: Habit): void {
    const db = getDatabase();
    db.runSync(
      `INSERT INTO habits (
         id, title, description, icon, category, time_of_day, frequency_type, frequency_days,
         target_count, unit, created_at, archived, color, priority, comparator, start_date, end_date, reminders_json, auto_track_json
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        habit.id,
        habit.title,
        habit.description,
        habit.icon,
        habit.category,
        habit.timeOfDay,
        habit.frequencyType,
        habit.frequencyDays.join(','),
        habit.targetCount,
        habit.unit,
        habit.createdAt,
        habit.archived ? 1 : 0,
        habit.color || '',
        habit.priority || 'medium',
        habit.comparator || 'at_least',
        habit.startDate || '',
        habit.endDate || '',
        habit.remindersJson || '[]',
        habit.autoTrackJson || '',
      ]
    );
  },

  /**
   * Log or update habit completion for a specific date
   */
  setHabitStatus(habitId: string, dateStr: string, status: HabitLogStatus, value = 1, notes?: string): void {
    const db = getDatabase();
    const existing = db.getFirstSync<any>(
      `SELECT id FROM habit_logs WHERE habit_id = ? AND date = ?`,
      [habitId, dateStr]
    );

    const now = new Date().toISOString();

    if (existing) {
      db.runSync(
        `UPDATE habit_logs SET status = ?, value = ?, notes = COALESCE(?, notes), created_at = ? WHERE id = ?`,
        [status, value, notes ?? null, now, existing.id]
      );
    } else {
      const logId = `log_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      db.runSync(
        `INSERT INTO habit_logs (id, habit_id, date, status, value, notes, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [logId, habitId, dateStr, status, value, notes ?? null, now]
      );
    }
  },

  /**
   * Delete habit
   */
  deleteHabit(habitId: string): void {
    const db = getDatabase();
    db.runSync(`DELETE FROM habits WHERE id = ?`, [habitId]);
    db.runSync(`DELETE FROM habit_logs WHERE habit_id = ?`, [habitId]);
  },

  /**
   * Update an existing habit configuration
   */
  updateHabit(habit: Habit): void {
    const db = getDatabase();
    db.runSync(
      `UPDATE habits SET
         title = ?, description = ?, icon = ?, category = ?, time_of_day = ?,
         frequency_type = ?, frequency_days = ?, target_count = ?, unit = ?,
         color = ?, priority = ?, comparator = ?, start_date = ?, end_date = ?, reminders_json = ?, auto_track_json = ?
       WHERE id = ?`,
      [
        habit.title,
        habit.description,
        habit.icon,
        habit.category,
        habit.timeOfDay,
        habit.frequencyType,
        habit.frequencyDays.join(','),
        habit.targetCount,
        habit.unit,
        habit.color || '',
        habit.priority || 'medium',
        habit.comparator || 'at_least',
        habit.startDate || '',
        habit.endDate || '',
        habit.remindersJson || '[]',
        habit.autoTrackJson || '',
        habit.id,
      ]
    );
  },

  /**
   * Fetch all logs for one habit ordered newest first
   */
  getHabitLogs(habitId: string): HabitLog[] {
    const db = getDatabase();
    const rows = db.getAllSync<any>(
      `SELECT * FROM habit_logs WHERE habit_id = ? ORDER BY date DESC`,
      [habitId]
    );
    return rows.map((row) => ({
      id: row.id,
      habitId: row.habit_id,
      date: row.date,
      status: row.status as HabitLogStatus,
      value: row.value ?? 0,
      notes: row.notes ?? undefined,
      createdAt: row.created_at,
    }));
  },

  /**
   * Fetch all habit logs within an inclusive date range (YYYY-MM-DD)
   */
  getLogsBetween(startDate: string, endDate: string): HabitLog[] {
    const db = getDatabase();
    const rows = db.getAllSync<any>(
      `SELECT * FROM habit_logs WHERE date >= ? AND date <= ? ORDER BY date ASC`,
      [startDate, endDate]
    );
    return rows.map((row) => ({
      id: row.id,
      habitId: row.habit_id,
      date: row.date,
      status: row.status as HabitLogStatus,
      value: row.value ?? 0,
      notes: row.notes ?? undefined,
      createdAt: row.created_at,
    }));
  },

  /**
   * Calculate detailed statistics for a habit (matching Routinr's exact 2x2 stats card and 30-day history)
   */
  getHabitStatistics(habitId: string): HabitStatistics {
    const db = getDatabase();
    const logs = db.getAllSync<any>(
      `SELECT date, status FROM habit_logs WHERE habit_id = ? ORDER BY date DESC`,
      [habitId]
    );

    const completedLogs = logs.filter((l) => l.status === 'completed');
    const daysDone = completedLogs.length;

    // Build 30-day history
    const dailyHistory: { date: string; dayNumber: number; completed: boolean }[] = [];
    const today = new Date();
    const logDateSet = new Set(completedLogs.map((l) => l.date));

    for (let i = 29; i >= 0; i--) {
      const d = subDays(today, i);
      const dStr = format(d, 'yyyy-MM-dd');
      dailyHistory.push({
        date: dStr,
        dayNumber: d.getDate(),
        completed: logDateSet.has(dStr),
      });
    }

    const totalTrackedDays = Math.max(logs.length, 1);
    const consistencyPercentage = totalTrackedDays > 0 ? Math.round((daysDone / totalTrackedDays) * 100) : 100;
    const daysMissed = logs.filter((l) => l.status === 'skipped').length;
    const currentStreak = daysDone > 0 ? Math.min(daysDone, 1) : 0;
    const bestRun = Math.max(currentStreak, 1);

    const unlockedLevel = daysDone >= 3 ? 3 : daysDone >= 1 ? 1 : 0;
    const checkInsNeededForInsights = Math.max(0, 3 - daysDone);

    return {
      habitId,
      consistencyPercentage: consistencyPercentage || 100,
      daysDone,
      totalDays: totalTrackedDays,
      daysMissed,
      bestRun,
      currentRun: currentStreak,
      streak: currentStreak,
      unlockedLevel,
      checkInsNeededForInsights,
      dailyHistory,
    };
  },
};

