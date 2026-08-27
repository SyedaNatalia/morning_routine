import { pool } from '../config/db';

export const markActivityComplete = async (
  userId: number,
  activityId: number,
  routineId: number
) => {
  // NOTE: toISOString() gives UTC date, which is wrong for Pakistan (UTC+5) —
  // early-morning completions (12am-5am local) would get saved under the
  // previous day. en-CA locale formats as YYYY-MM-DD in the given timezone.
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Karachi' }); // YYYY-MM-DD
  const result = await pool.query(
    `INSERT INTO activity_completions (user_id, activity_id, routine_id, completed_date) 
     VALUES ($1, $2, $3, $4) RETURNING *`,
    [userId, activityId, routineId, today]
  );
  return result.rows[0];
};

export const getHistoryByMonth = async (userId: number, year: number, month: number) => {
  const result = await pool.query(
    `SELECT ac.*, a.name, a.duration_minutes, a.icon 
     FROM activity_completions ac
     JOIN activities a ON ac.activity_id = a.id
     WHERE ac.user_id = $1 
     AND EXTRACT(YEAR FROM ac.completed_date) = $2 
     AND EXTRACT(MONTH FROM ac.completed_date) = $3
     ORDER BY ac.completed_date`,
    [userId, year, month]
  );
  return result.rows;
};

export const getStreak = async (userId: number) => {
  const result = await pool.query(
    `SELECT DISTINCT completed_date FROM activity_completions 
     WHERE user_id = $1 ORDER BY completed_date DESC`,
    [userId]
  );
  return result.rows;
};