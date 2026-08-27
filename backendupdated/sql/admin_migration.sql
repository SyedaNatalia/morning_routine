-- Run this once against your Postgres database (e.g. via psql, or your DB
-- provider's SQL console) before using the updated admin dashboard.
-- It is safe to re-run: every statement is idempotent.

-- 1. Ban support on users -----------------------------------------------
ALTER TABLE users ADD COLUMN IF NOT EXISTS is_banned BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE users ADD COLUMN IF NOT EXISTS ban_reason TEXT;

-- 2. SMTP settings (single row, id = 1) ----------------------------------
CREATE TABLE IF NOT EXISTS email_settings (
  id SERIAL PRIMARY KEY,
  smtp_host TEXT,
  smtp_port INTEGER DEFAULT 465,
  smtp_secure BOOLEAN DEFAULT true,
  smtp_user TEXT,
  smtp_pass TEXT,
  from_name TEXT,
  from_email TEXT,
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 3. Editable email templates --------------------------------------------
CREATE TABLE IF NOT EXISTS email_templates (
  key TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  description TEXT NOT NULL,
  placeholders TEXT[] NOT NULL DEFAULT '{}',
  subject TEXT NOT NULL,
  html_body TEXT NOT NULL,
  default_subject TEXT NOT NULL,
  default_html_body TEXT NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

INSERT INTO email_templates (key, label, description, placeholders, subject, html_body, default_subject, default_html_body)
VALUES
(
  'password_reset',
  'Password Reset Code',
  'Sent when a user requests a password reset OTP.',
  ARRAY['{{name}}', '{{otp}}'],
  'Password Reset Code',
  '<div style="font-family: sans-serif; padding: 20px;"><h2>Password Reset Request</h2><p>Hi {{name}},</p><p>Your verification code is:</p><h1 style="letter-spacing: 6px; color: #FF8A5C;">{{otp}}</h1><p>This code will expire in 15 minutes. If you didn''t request this, please ignore this email.</p></div>',
  'Password Reset Code',
  '<div style="font-family: sans-serif; padding: 20px;"><h2>Password Reset Request</h2><p>Hi {{name}},</p><p>Your verification code is:</p><h1 style="letter-spacing: 6px; color: #FF8A5C;">{{otp}}</h1><p>This code will expire in 15 minutes. If you didn''t request this, please ignore this email.</p></div>'
),
(
  'welcome',
  'Welcome Email',
  'Sent right after a new user signs up.',
  ARRAY['{{name}}'],
  'Welcome to Morning Routine ☀️',
  '<div style="font-family: sans-serif; padding: 20px;"><h2>Welcome, {{name}}!</h2><p>We''re glad you''re here. Let''s start building better mornings together.</p></div>',
  'Welcome to Morning Routine ☀️',
  '<div style="font-family: sans-serif; padding: 20px;"><h2>Welcome, {{name}}!</h2><p>We''re glad you''re here. Let''s start building better mornings together.</p></div>'
),
(
  'account_banned',
  'Account Banned Notice',
  'Sent to a user when an admin bans their account.',
  ARRAY['{{name}}', '{{reason}}'],
  'Your account has been suspended',
  '<div style="font-family: sans-serif; padding: 20px;"><h2>Account Suspended</h2><p>Hi {{name}},</p><p>Your Morning Routine account has been suspended by an administrator.</p><p><strong>Reason:</strong> {{reason}}</p></div>',
  'Your account has been suspended',
  '<div style="font-family: sans-serif; padding: 20px;"><h2>Account Suspended</h2><p>Hi {{name}},</p><p>Your Morning Routine account has been suspended by an administrator.</p><p><strong>Reason:</strong> {{reason}}</p></div>'
),
(
  'account_restored',
  'Account Restored Notice',
  'Sent to a user when an admin unbans their account.',
  ARRAY['{{name}}'],
  'Your account has been restored',
  '<div style="font-family: sans-serif; padding: 20px;"><h2>Account Restored</h2><p>Hi {{name}},</p><p>Good news your Morning Routine account has been restored and you can sign in again.</p></div>',
  'Your account has been restored',
  '<div style="font-family: sans-serif; padding: 20px;"><h2>Account Restored</h2><p>Hi {{name}},</p><p>Good news your Morning Routine account has been restored and you can sign in again.</p></div>'
)
ON CONFLICT (key) DO NOTHING;
