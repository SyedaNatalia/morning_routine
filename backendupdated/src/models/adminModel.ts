import { pool } from '../config/db';

export const getDashboardStats = async () => {
  const totalUsersResult = await pool.query('SELECT COUNT(*)::int AS count FROM users');
  const totalUsers = totalUsersResult.rows[0].count;

  const activeTodayResult = await pool.query(
    `SELECT COUNT(DISTINCT user_id)::int AS count
     FROM activity_completions
     WHERE completed_date = CURRENT_DATE`
  );
  const activeToday = activeTodayResult.rows[0].count;

  const totalActivitiesCompletedResult = await pool.query(
    'SELECT COUNT(*)::int AS count FROM activity_completions'
  );
  const totalActivitiesCompleted = totalActivitiesCompletedResult.rows[0].count;

  const totalCustomRoutinesResult = await pool.query(
    'SELECT COUNT(*)::int AS count FROM routines WHERE is_custom = true'
  );
  const totalCustomRoutines = totalCustomRoutinesResult.rows[0].count;

  const signupsResult = await pool.query(
    `SELECT
       TO_CHAR(d.day, 'Dy') AS label,
       COALESCE(COUNT(u.id), 0)::int AS count
     FROM generate_series(CURRENT_DATE - INTERVAL '6 days', CURRENT_DATE, INTERVAL '1 day') AS d(day)
     LEFT JOIN users u ON DATE(u.created_at) = d.day
     GROUP BY d.day
     ORDER BY d.day`
  );

  return {
    totalUsers,
    activeToday,
    totalActivitiesCompleted,
    totalCustomRoutines,
    signupsLast7Days: signupsResult.rows,
  };
};

export const getRecentActivityLog = async (limit = 100) => {
  const result = await pool.query(
    `SELECT
       ac.id,
       u.name AS user_name,
       u.email AS user_email,
       a.name AS activity_name,
       r.title AS routine_title,
       ac.completed_date AS completed_at
     FROM activity_completions ac
     JOIN users u ON ac.user_id = u.id
     JOIN activities a ON ac.activity_id = a.id
     LEFT JOIN routines r ON ac.routine_id = r.id
     ORDER BY ac.completed_date DESC, ac.id DESC
     LIMIT $1`,
    [limit]
  );
  return result.rows;
};

// ---- Users ----

export const getAllUsersWithStats = async () => {
  const result = await pool.query(
    `SELECT
       u.id, u.name, u.email, u.created_at, u.profile_picture, u.is_banned, u.ban_reason,
       COALESCE(routine_counts.total_routines, 0) AS total_routines,
       COALESCE(activity_stats.active_days, 0) AS active_days,
       activity_stats.last_active
     FROM users u
     LEFT JOIN (
       SELECT user_id, COUNT(*)::int AS total_routines
       FROM routines
       WHERE is_custom = true
       GROUP BY user_id
     ) routine_counts ON routine_counts.user_id = u.id
     LEFT JOIN (
       SELECT user_id, COUNT(DISTINCT completed_date)::int AS active_days, MAX(completed_date) AS last_active
       FROM activity_completions
       GROUP BY user_id
     ) activity_stats ON activity_stats.user_id = u.id
     ORDER BY u.created_at DESC`
  );
  return result.rows;
};

export const getUserDetailById = async (userId: number) => {
  const userResult = await pool.query(
    `SELECT id, name, email, created_at, wake_time, profile_picture, is_banned, ban_reason
     FROM users WHERE id = $1`,
    [userId]
  );
  const user = userResult.rows[0];
  if (!user) return null;

  const routinesResult = await pool.query(
    `SELECT r.id, r.title, r.description, r.icon, r.color, r.created_at,
       (SELECT COUNT(*)::int FROM activities a WHERE a.routine_id = r.id) AS activity_count
     FROM routines r
     WHERE r.user_id = $1 AND r.is_custom = true
     ORDER BY r.created_at DESC`,
    [userId]
  );

  const completionsResult = await pool.query(
    `SELECT ac.id, a.name AS activity_name, ac.completed_date AS completed_at
     FROM activity_completions ac
     JOIN activities a ON ac.activity_id = a.id
     WHERE ac.user_id = $1
     ORDER BY ac.completed_date DESC
     LIMIT 20`,
    [userId]
  );

  const activeDaysResult = await pool.query(
    `SELECT COUNT(DISTINCT completed_date)::int AS count FROM activity_completions WHERE user_id = $1`,
    [userId]
  );

  return {
    user,
    routines: routinesResult.rows,
    recentCompletions: completionsResult.rows,
    activeDaysCount: activeDaysResult.rows[0].count,
  };
};

// ---- Routines & global templates ----

export const getRoutinesOverview = async () => {
  const templatesResult = await pool.query(
    `SELECT r.id, r.title, r.description, r.icon, r.color,
       (SELECT COUNT(*)::int FROM activities a WHERE a.routine_id = r.id) AS activity_count,
       (SELECT COUNT(*)::int FROM activity_completions ac WHERE ac.routine_id = r.id) AS total_completions
     FROM routines r
     WHERE r.user_id IS NULL
     ORDER BY r.id`
  );

  const customRoutinesResult = await pool.query(
    `SELECT r.id, r.title, r.created_at, u.name AS user_name, u.email AS user_email,
       (SELECT COUNT(*)::int FROM activities a WHERE a.routine_id = r.id) AS activity_count
     FROM routines r
     JOIN users u ON r.user_id = u.id
     WHERE r.is_custom = true
     ORDER BY r.created_at DESC
     LIMIT 100`
  );

  return {
    templates: templatesResult.rows,
    customRoutines: customRoutinesResult.rows,
  };
};

export const getGlobalTemplateById = async (templateId: number) => {
  const templateResult = await pool.query(
    `SELECT id, title, description, icon, color FROM routines WHERE id = $1 AND user_id IS NULL`,
    [templateId]
  );
  const template = templateResult.rows[0];
  if (!template) return null;

  const activitiesResult = await pool.query(
    `SELECT id, name, duration_minutes, icon, order_index FROM activities WHERE routine_id = $1 ORDER BY order_index`,
    [templateId]
  );

  return { ...template, activities: activitiesResult.rows };
};

type TemplateActivityInput = { name: string; durationMinutes: number; icon: string };

export const createGlobalTemplate = async (
  title: string,
  description: string,
  icon: string,
  color: string,
  activities: TemplateActivityInput[]
) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const routineResult = await client.query(
      `INSERT INTO routines (user_id, title, description, icon, color, is_custom)
       VALUES (NULL, $1, $2, $3, $4, false) RETURNING *`,
      [title, description, icon, color]
    );
    const routine = routineResult.rows[0];

    for (let i = 0; i < activities.length; i++) {
      const a = activities[i];
      await client.query(
        `INSERT INTO activities (routine_id, name, duration_minutes, icon, order_index)
         VALUES ($1, $2, $3, $4, $5)`,
        [routine.id, a.name, a.durationMinutes, a.icon, i]
      );
    }

    await client.query('COMMIT');
    return await getGlobalTemplateById(routine.id);
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

export const updateGlobalTemplate = async (
  templateId: number,
  title: string,
  description: string,
  icon: string,
  color: string,
  activities: TemplateActivityInput[]
) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const routineResult = await client.query(
      `UPDATE routines SET title = $1, description = $2, icon = $3, color = $4
       WHERE id = $5 AND user_id IS NULL RETURNING *`,
      [title, description, icon, color, templateId]
    );
    if (routineResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return null;
    }

    await client.query('DELETE FROM activities WHERE routine_id = $1', [templateId]);
    for (let i = 0; i < activities.length; i++) {
      const a = activities[i];
      await client.query(
        `INSERT INTO activities (routine_id, name, duration_minutes, icon, order_index)
         VALUES ($1, $2, $3, $4, $5)`,
        [templateId, a.name, a.durationMinutes, a.icon, i]
      );
    }

    await client.query('COMMIT');
    return await getGlobalTemplateById(templateId);
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

export const deleteGlobalTemplate = async (templateId: number) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM activity_completions WHERE routine_id = $1', [templateId]);
    await client.query('DELETE FROM activities WHERE routine_id = $1', [templateId]);
    const result = await client.query('DELETE FROM routines WHERE id = $1 AND user_id IS NULL RETURNING id', [
      templateId,
    ]);
    await client.query('COMMIT');
    return result.rows.length > 0;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};
