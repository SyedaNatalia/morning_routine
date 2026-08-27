import { pool } from '../config/db';

export const getSettings = async (userId: number) => {
  const result = await pool.query('SELECT * FROM settings WHERE user_id = $1', [userId]);
  if (result.rows.length === 0) {
    const created = await pool.query(
      'INSERT INTO settings (user_id) VALUES ($1) RETURNING *',
      [userId]
    );
    return created.rows[0];
  }
  return result.rows[0];
};

export const updateSettings = async (
  userId: number,
  reminderEnabled: boolean,
  soundEnabled: boolean,
  darkMode: boolean
) => {
  const result = await pool.query(
    `UPDATE settings SET reminder_enabled = $1, sound_enabled = $2, dark_mode = $3 
     WHERE user_id = $4 RETURNING *`,
    [reminderEnabled, soundEnabled, darkMode, userId]
  );
  return result.rows[0];
};

export const updateWakeTime = async (userId: number, wakeTime: string) => {
  const result = await pool.query(
    'UPDATE users SET wake_time = $1 WHERE id = $2 RETURNING id, name, email, wake_time',
    [wakeTime, userId]
  );
  return result.rows[0];
};