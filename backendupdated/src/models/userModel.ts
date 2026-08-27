import { pool } from '../config/db';

export const createUser = async (name: string, email: string, passwordHash: string) => {
  const result = await pool.query(
    'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email, created_at',
    [name, email, passwordHash]
  );
  return result.rows[0];
};

export const findUserByEmail = async (email: string) => {
  const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
  return result.rows[0];
};

export const updateUserProfile = async (userId: number, name: string, email: string) => {
  const result = await pool.query(
    'UPDATE users SET name = $1, email = $2 WHERE id = $3 RETURNING id, name, email',
    [name, email, userId]
  );
  return result.rows[0];
};

export const updateProfilePicture = async (userId: number, imagePath: string) => {
  const result = await pool.query(
    'UPDATE users SET profile_picture = $1 WHERE id = $2 RETURNING id, name, email, profile_picture',
    [imagePath, userId]
  );
  return result.rows[0];
};

export const saveResetOtp = async (email: string, otp: string) => {
  const expiry = new Date(Date.now() + 15 * 60 * 1000);
  await pool.query(
    'UPDATE users SET reset_otp = $1, reset_otp_expiry = $2 WHERE email = $3',
    [otp, expiry, email]
  );
};

export const verifyResetOtp = async (email: string, otp: string) => {
  const result = await pool.query(
    'SELECT * FROM users WHERE email = $1 AND reset_otp = $2 AND reset_otp_expiry > NOW()',
    [email, otp]
  );
  return result.rows[0];
};

export const resetPasswordByEmail = async (email: string, newPasswordHash: string) => {
  await pool.query(
    'UPDATE users SET password_hash = $1, reset_otp = NULL, reset_otp_expiry = NULL WHERE email = $2',
    [newPasswordHash, email]
  );
};

export const findUserById = async (userId: number) => {
  const result = await pool.query('SELECT * FROM users WHERE id = $1', [userId]);
  return result.rows[0];
};

export const banUserById = async (userId: number, reason: string | null) => {
  const result = await pool.query(
    'UPDATE users SET is_banned = true, ban_reason = $1 WHERE id = $2 RETURNING id, name, email, is_banned, ban_reason',
    [reason || null, userId]
  );
  return result.rows[0];
};

export const unbanUserById = async (userId: number) => {
  const result = await pool.query(
    'UPDATE users SET is_banned = false, ban_reason = NULL WHERE id = $1 RETURNING id, name, email, is_banned, ban_reason',
    [userId]
  );
  return result.rows[0];
};

export const deleteUserCascade = async (userId: number) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(
      `DELETE FROM activities WHERE routine_id IN (SELECT id FROM routines WHERE user_id = $1)`,
      [userId]
    );
    await client.query('DELETE FROM activity_completions WHERE user_id = $1', [userId]);
    await client.query('DELETE FROM routines WHERE user_id = $1', [userId]);
    await client.query('DELETE FROM notifications WHERE user_id = $1', [userId]);
    await client.query('DELETE FROM settings WHERE user_id = $1', [userId]);
    await client.query('DELETE FROM users WHERE id = $1', [userId]);
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};