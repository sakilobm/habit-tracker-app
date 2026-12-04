import { getDatabase } from './database';

/**
 * Synchronous SQLite Key-Value Repository for App Settings & User Profile
 */
export const settingsRepository = {
  getAll(): Record<string, string> {
    const db = getDatabase();
    const rows = db.getAllSync<{ key: string; value: string }>(
      `SELECT key, value FROM app_settings`
    );
    const map: Record<string, string> = {};
    for (const row of rows) {
      map[row.key] = row.value;
    }
    return map;
  },

  set(key: string, value: string): void {
    const db = getDatabase();
    db.runSync(
      `INSERT INTO app_settings (key, value) VALUES (?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
      [key, value]
    );
  },

  setMany(entries: Record<string, string>): void {
    const db = getDatabase();
    db.withTransactionSync(() => {
      for (const [key, value] of Object.entries(entries)) {
        db.runSync(
          `INSERT INTO app_settings (key, value) VALUES (?, ?)
           ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
          [key, value]
        );
      }
    });
  },

  async setAsync(key: string, value: string): Promise<void> {
    const db = getDatabase();
    await db.runAsync(
      `INSERT INTO app_settings (key, value) VALUES (?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
      [key, value]
    );
  },

  async setManyAsync(entries: Record<string, string>): Promise<void> {
    const db = getDatabase();
    await db.withTransactionAsync(async () => {
      for (const [key, value] of Object.entries(entries)) {
        await db.runAsync(
          `INSERT INTO app_settings (key, value) VALUES (?, ?)
           ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
          [key, value]
        );
      }
    });
  },
};
