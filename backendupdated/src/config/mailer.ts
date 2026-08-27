import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import { pool } from './db';

dotenv.config();

// ---- SMTP settings (DB-driven, falls back to .env if not configured yet) ----

export const getEmailSettings = async () => {
  const result = await pool.query('SELECT * FROM email_settings WHERE id = 1');
  const row = result.rows[0];
  return {
    smtp_host: row?.smtp_host || '',
    smtp_port: row?.smtp_port || 465,
    smtp_secure: row?.smtp_secure ?? true,
    smtp_user: row?.smtp_user || '',
    from_name: row?.from_name || 'Morning Routine',
    from_email: row?.from_email || row?.smtp_user || '',
    hasPassword: Boolean(row?.smtp_pass),
  };
};

export const updateEmailSettings = async (data: {
  smtp_host: string;
  smtp_port: number;
  smtp_secure: boolean;
  smtp_user: string;
  smtp_pass?: string;
  from_name: string;
  from_email: string;
}) => {
  const result = await pool.query(
    `INSERT INTO email_settings (id, smtp_host, smtp_port, smtp_secure, smtp_user, smtp_pass, from_name, from_email, updated_at)
     VALUES (1, $1, $2, $3, $4, $5, $6, $7, NOW())
     ON CONFLICT (id) DO UPDATE SET
       smtp_host = EXCLUDED.smtp_host,
       smtp_port = EXCLUDED.smtp_port,
       smtp_secure = EXCLUDED.smtp_secure,
       smtp_user = EXCLUDED.smtp_user,
       smtp_pass = COALESCE(NULLIF(EXCLUDED.smtp_pass, ''), email_settings.smtp_pass),
       from_name = EXCLUDED.from_name,
       from_email = EXCLUDED.from_email,
       updated_at = NOW()
     RETURNING *`,
    [
      data.smtp_host,
      data.smtp_port,
      data.smtp_secure,
      data.smtp_user,
      data.smtp_pass || '',
      data.from_name,
      data.from_email,
    ]
  );
  const row = result.rows[0];
  return {
    smtp_host: row.smtp_host,
    smtp_port: row.smtp_port,
    smtp_secure: row.smtp_secure,
    smtp_user: row.smtp_user,
    from_name: row.from_name,
    from_email: row.from_email,
    hasPassword: Boolean(row.smtp_pass),
  };
};

const getTransporter = async () => {
  const result = await pool.query('SELECT * FROM email_settings WHERE id = 1');
  const row = result.rows[0];

  if (row?.smtp_host && row?.smtp_user && row?.smtp_pass) {
    return {
      transporter: nodemailer.createTransport({
        host: row.smtp_host,
        port: row.smtp_port || 465,
        secure: row.smtp_secure ?? true,
        auth: { user: row.smtp_user, pass: row.smtp_pass },
      }),
      from: `"${row.from_name || 'Morning Routine'}" <${row.from_email || row.smtp_user}>`,
    };
  }

  // Fall back to the legacy .env Gmail credentials until SMTP is configured in the admin panel.
  if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    return {
      transporter: nodemailer.createTransport({
        service: 'gmail',
        auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
      }),
      from: `"Morning Routine" <${process.env.EMAIL_USER}>`,
    };
  }

  throw new Error('Email is not configured. Set it up in the admin panel under Email Settings.');
};

// ---- Templates ----

export const getEmailTemplates = async () => {
  const result = await pool.query(
    'SELECT key, label, description, placeholders, subject, html_body FROM email_templates ORDER BY key'
  );
  return result.rows;
};

export const getEmailTemplateByKey = async (key: string) => {
  const result = await pool.query(
    'SELECT key, label, description, placeholders, subject, html_body FROM email_templates WHERE key = $1',
    [key]
  );
  return result.rows[0];
};

export const updateEmailTemplateByKey = async (key: string, subject: string, htmlBody: string) => {
  const result = await pool.query(
    `UPDATE email_templates SET subject = $1, html_body = $2, updated_at = NOW()
     WHERE key = $3
     RETURNING key, label, description, placeholders, subject, html_body`,
    [subject, htmlBody, key]
  );
  return result.rows[0];
};

export const resetEmailTemplateByKey = async (key: string) => {
  const result = await pool.query(
    `UPDATE email_templates SET subject = default_subject, html_body = default_html_body, updated_at = NOW()
     WHERE key = $1
     RETURNING key, label, description, placeholders, subject, html_body`,
    [key]
  );
  return result.rows[0];
};

const renderTemplate = (text: string, data: Record<string, string>) => {
  let result = text;
  for (const [key, value] of Object.entries(data)) {
    result = result.split(`{{${key}}}`).join(value ?? '');
  }
  return result;
};

// ---- Sending ----

export const sendTemplateEmail = async (key: string, toEmail: string, data: Record<string, string>) => {
  const template = await getEmailTemplateByKey(key);
  if (!template) {
    throw new Error(`Unknown email template: ${key}`);
  }
  const { transporter, from } = await getTransporter();
  await transporter.sendMail({
    from,
    to: toEmail,
    subject: renderTemplate(template.subject, data),
    html: renderTemplate(template.html_body, data),
  });
};

export const sendRawEmail = async (toEmail: string, subject: string, html: string) => {
  const { transporter, from } = await getTransporter();
  await transporter.sendMail({ from, to: toEmail, subject, html });
};

// Backward-compatible helper (used previously by authController).
export const sendOtpEmail = async (toEmail: string, otp: string, name = 'there') => {
  await sendTemplateEmail('password_reset', toEmail, { otp, name });
};
