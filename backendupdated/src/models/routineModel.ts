import { pool } from '../config/db';

export const getTemplates = async () => {
  const result = await pool.query('SELECT * FROM routines WHERE user_id IS NULL ORDER BY id');
  return result.rows;
};

export const getUserRoutines = async (userId: number) => {
  const result = await pool.query('SELECT * FROM routines WHERE user_id = $1 ORDER BY created_at DESC', [userId]);
  return result.rows;
};

export const createRoutine = async (
  userId: number,
  title: string,
  description: string,
  icon: string,
  color: string
) => {
  const result = await pool.query(
    `INSERT INTO routines (user_id, title, description, icon, color, is_custom) 
     VALUES ($1, $2, $3, $4, $5, true) RETURNING *`,
    [userId, title, description, icon, color]
  );
  return result.rows[0];
};

export const getRoutineActivities = async (routineId: number) => {
  const result = await pool.query(
    'SELECT * FROM activities WHERE routine_id = $1 ORDER BY order_index',
    [routineId]
  );
  return result.rows;
};

export const addActivity = async (
  routineId: number,
  name: string,
  durationMinutes: number,
  icon: string,
  orderIndex: number
) => {
  const result = await pool.query(
    `INSERT INTO activities (routine_id, name, duration_minutes, icon, order_index) 
     VALUES ($1, $2, $3, $4, $5) RETURNING *`,
    [routineId, name, durationMinutes, icon, orderIndex]
  );
  return result.rows[0];
};

export const setActiveRoutine = async (userId: number, routineId: number) => {
  await pool.query('UPDATE routines SET is_active = false WHERE user_id = $1', [userId]);
  const result = await pool.query(
    'UPDATE routines SET is_active = true WHERE id = $1 RETURNING *',
    [routineId]
  );
  return result.rows[0];
};