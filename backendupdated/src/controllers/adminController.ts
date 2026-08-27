import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import {
  getDashboardStats,
  getRecentActivityLog,
  getAllUsersWithStats,
  getUserDetailById,
  getRoutinesOverview,
  getGlobalTemplateById,
  createGlobalTemplate,
  updateGlobalTemplate,
  deleteGlobalTemplate,
} from '../models/adminModel';
import { findUserById, banUserById, unbanUserById, deleteUserCascade } from '../models/userModel';
import { createNotification } from '../models/notificationModel';
import {
  getEmailSettings,
  updateEmailSettings,
  getEmailTemplates,
  getEmailTemplateByKey,
  updateEmailTemplateByKey,
  resetEmailTemplateByKey,
  sendTemplateEmail,
  sendRawEmail,
} from '../config/mailer';

export const adminLogin = async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Username and password are required' });
    }

    if (username !== process.env.ADMIN_USERNAME) {
      return res.status(400).json({ success: false, message: 'Invalid username or password' });
    }

    const isMatch = await bcrypt.compare(password, process.env.ADMIN_PASSWORD_HASH as string);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Invalid username or password' });
    }

    const token = jwt.sign({ isAdmin: true }, process.env.JWT_SECRET as string, { expiresIn: '7d' });

    res.json({ success: true, token });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
};

export const getStats = async (req: Request, res: Response) => {
  try {
    const stats = await getDashboardStats();
    res.json({ success: true, stats });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
};

export const getActivityLog = async (req: Request, res: Response) => {
  try {
    const log = await getRecentActivityLog(100);
    res.json({ success: true, log });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
};

// ---- Users ----

export const getUsers = async (req: Request, res: Response) => {
  try {
    const users = await getAllUsersWithStats();
    res.json({ success: true, users });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
};

export const getUserDetail = async (req: Request, res: Response) => {
  try {
    const userId = Number(req.params.id);
    const detail = await getUserDetailById(userId);
    if (!detail) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({ success: true, ...detail });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
};

export const deleteUser = async (req: Request, res: Response) => {
  try {
    const userId = Number(req.params.id);
    const user = await findUserById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    await deleteUserCascade(userId);

    try {
      await sendTemplateEmail('account_deleted', user.email, { name: user.name });
    } catch (emailErr) {
      // Deletion still succeeds even if the notice email couldn't be sent (e.g. SMTP not configured yet).
      console.error('Failed to send account-deleted notice email:', (emailErr as Error).message);
    }

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
};

export const banUser = async (req: Request, res: Response) => {
  try {
    const userId = Number(req.params.id);
    const { reason } = req.body;
    const user = await findUserById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const updated = await banUserById(userId, reason || null);

    try {
      await sendTemplateEmail('account_banned', user.email, {
        name: user.name,
        reason: reason || 'No reason provided.',
      });
      await createNotification(userId, 'Account suspended', reason || 'Your account has been suspended.', 'account');
    } catch (emailErr) {
      // Ban still succeeds even if the notice email couldn't be sent (e.g. SMTP not configured yet).
      console.error('Failed to send ban notice email:', (emailErr as Error).message);
    }

    res.json({ success: true, user: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
};

export const unbanUser = async (req: Request, res: Response) => {
  try {
    const userId = Number(req.params.id);
    const user = await findUserById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const updated = await unbanUserById(userId);

    try {
      await sendTemplateEmail('account_restored', user.email, { name: user.name });
      await createNotification(userId, 'Account restored', 'Your account has been restored welcome back!', 'account');
    } catch (emailErr) {
      console.error('Failed to send unban notice email:', (emailErr as Error).message);
    }

    res.json({ success: true, user: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
};

// ---- Routines & global templates ----

export const getRoutines = async (req: Request, res: Response) => {
  try {
    const overview = await getRoutinesOverview();
    res.json({ success: true, templates: overview.templates, customRoutines: overview.customRoutines });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
};

export const getTemplate = async (req: Request, res: Response) => {
  try {
    const templateId = Number(req.params.id);
    const template = await getGlobalTemplateById(templateId);
    if (!template) {
      return res.status(404).json({ success: false, message: 'Template not found' });
    }
    res.json({ success: true, template });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
};

export const createTemplate = async (req: Request, res: Response) => {
  try {
    const { title, description, icon, color, activities } = req.body;
    if (!title || !Array.isArray(activities) || activities.length === 0) {
      return res.status(400).json({ success: false, message: 'Title and at least one activity are required' });
    }
    const template = await createGlobalTemplate(title, description || '', icon || 'wb_sunny_rounded', color || '#4A90D9', activities);
    res.status(201).json({ success: true, template });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
};

export const updateTemplate = async (req: Request, res: Response) => {
  try {
    const templateId = Number(req.params.id);
    const { title, description, icon, color, activities } = req.body;
    if (!title || !Array.isArray(activities) || activities.length === 0) {
      return res.status(400).json({ success: false, message: 'Title and at least one activity are required' });
    }
    const template = await updateGlobalTemplate(templateId, title, description || '', icon || 'wb_sunny_rounded', color || '#4A90D9', activities);
    if (!template) {
      return res.status(404).json({ success: false, message: 'Template not found' });
    }
    res.json({ success: true, template });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
};

export const deleteTemplate = async (req: Request, res: Response) => {
  try {
    const templateId = Number(req.params.id);
    const deleted = await deleteGlobalTemplate(templateId);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Template not found' });
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
};

// ---- Email settings ----

export const getEmailSettingsHandler = async (req: Request, res: Response) => {
  try {
    const settings = await getEmailSettings();
    res.json({ success: true, settings });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
};

export const updateEmailSettingsHandler = async (req: Request, res: Response) => {
  try {
    const { smtp_host, smtp_port, smtp_secure, smtp_user, smtp_pass, from_name, from_email } = req.body;
    if (!smtp_host || !smtp_port || !smtp_user || !from_name || !from_email) {
      return res.status(400).json({ success: false, message: 'All SMTP fields except password are required' });
    }
    const settings = await updateEmailSettings({
      smtp_host,
      smtp_port: Number(smtp_port),
      smtp_secure: Boolean(smtp_secure),
      smtp_user,
      smtp_pass,
      from_name,
      from_email,
    });
    res.json({ success: true, settings });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
};

export const testEmailSettingsHandler = async (req: Request, res: Response) => {
  try {
    const { toEmail } = req.body;
    if (!toEmail) {
      return res.status(400).json({ success: false, message: 'toEmail is required' });
    }
    await sendRawEmail(
      toEmail,
      'Test Email Morning Routine Admin',
      '<div style="font-family: sans-serif; padding: 20px;"><h2>SMTP Test Successful</h2><p>Your Morning Routine admin panel is able to send emails with the current SMTP settings.</p></div>'
    );
    res.json({ success: true, message: `Test email sent to ${toEmail}` });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
};

// ---- Email templates ----

export const getEmailTemplatesHandler = async (req: Request, res: Response) => {
  try {
    const templates = await getEmailTemplates();
    res.json({ success: true, templates });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
};

export const getEmailTemplateHandler = async (req: Request, res: Response) => {
  try {
    const template = await getEmailTemplateByKey(req.params.key as string);
    if (!template) {
      return res.status(404).json({ success: false, message: 'Template not found' });
    }
    res.json({ success: true, template });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
};

export const updateEmailTemplateHandler = async (req: Request, res: Response) => {
  try {
    const { subject, html_body } = req.body;
    if (!subject || !html_body) {
      return res.status(400).json({ success: false, message: 'Subject and body are required' });
    }
    const template = await updateEmailTemplateByKey(req.params.key as string, subject, html_body);
    if (!template) {
      return res.status(404).json({ success: false, message: 'Template not found' });
    }
    res.json({ success: true, template });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
};

export const resetEmailTemplateHandler = async (req: Request, res: Response) => {
  try {
    const template = await resetEmailTemplateByKey(req.params.key as string);
    if (!template) {
      return res.status(404).json({ success: false, message: 'Template not found' });
    }
    res.json({ success: true, template });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
};

const SAMPLE_PLACEHOLDER_DATA: Record<string, string> = {
  name: 'Test User',
  otp: '123456',
  reason: 'This is a sample reason shown for preview purposes.',
};

export const previewEmailTemplateHandler = async (req: Request, res: Response) => {
  try {
    const { toEmail } = req.body;
    if (!toEmail) {
      return res.status(400).json({ success: false, message: 'toEmail is required' });
    }
    await sendTemplateEmail(req.params.key as string, toEmail, SAMPLE_PLACEHOLDER_DATA);
    res.json({ success: true, message: `Preview sent to ${toEmail}` });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
};