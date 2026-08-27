import { pool } from '../config/db';

export const getNotifications = async (userId: number) => {
  const result = await pool.query(
    'SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC',
    [userId]
  );
  return result.rows;
};

export const createNotification = async (
  userId: number,
  title: string,
  subtitle: string,
  type: string
) => {
  const result = await pool.query(
    `INSERT INTO notifications (user_id, title, subtitle, type) 
     VALUES ($1, $2, $3, $4) RETURNING *`,
    [userId, title, subtitle, type]
  );
  return result.rows[0];
};

export const markAsRead = async (id: number, userId: number) => {
  const result = await pool.query(
    'UPDATE notifications SET is_read = true WHERE id = $1 AND user_id = $2 RETURNING *',
    [id, userId]
  );
  return result.rows[0];
};

export const markAllAsRead = async (userId: number) => {
  await pool.query('UPDATE notifications SET is_read = true WHERE user_id = $1', [userId]);
};

export const deleteNotification = async (id: number, userId: number) => {
  await pool.query('DELETE FROM notifications WHERE id = $1 AND user_id = $2', [id, userId]);
};