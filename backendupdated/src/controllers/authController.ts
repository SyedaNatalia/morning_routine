import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { createUser, findUserByEmail } from '../models/userModel';
import { AuthRequest } from '../middleware/authMiddleware';
import { updateUserProfile } from '../models/userModel';
import { updateProfilePicture } from '../models/userModel';
import { createNotification } from '../models/notificationModel';
import { saveResetOtp, verifyResetOtp, resetPasswordByEmail } from '../models/userModel';
import { sendOtpEmail, sendTemplateEmail } from '../config/mailer';

export const forgotPassword = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required' });
    }

    const user = await findUserByEmail(email);
    if (!user) {

      return res.json({ success: true, message: 'If that email exists, a code has been sent' });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit code
    await saveResetOtp(email, otp);
    await sendOtpEmail(email, otp, user.name);

    res.json({ success: true, message: 'Reset code sent to your email' });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
};

export const resetPassword = async (req: Request, res: Response) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    const user = await verifyResetOtp(email, otp);
    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid or expired code' });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await resetPasswordByEmail(email, passwordHash);

    res.json({ success: true, message: 'Password reset successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
};

export const uploadProfilePicture = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No image uploaded' });
    }

    const imagePath = req.file.path.replace(/\\/g, '/'); // Windows backslash fix
    const user = await updateProfilePicture(req.userId!, imagePath);

    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
};

export const updateProfile = async (req: AuthRequest, res: Response) => {
  try {
    const { name, email } = req.body;
    if (!name || !email) {
      return res.status(400).json({ success: false, message: 'Name and email are required' });
    }
    const user = await updateUserProfile(req.userId!, name, email);
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
};

export const signup = async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await createUser(name, email, passwordHash);
    await createNotification(user.id, 'Welcome to Morning Routine! ☀️', "Let's start building better mornings together.", 'welcome');

    try {
      await sendTemplateEmail('welcome', user.email, { name: user.name });
    } catch (emailErr) {
      // Signup still succeeds even if the welcome email couldn't be sent (e.g. SMTP not configured yet).
      console.error('Failed to send welcome email:', (emailErr as Error).message);
    }

    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET as string, { expiresIn: '7d' });

    res.status(201).json({ success: true, user, token });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Invalid email or password' });
    }

    if (user.is_banned) {
      return res.status(403).json({
        success: false,
        message: user.ban_reason
          ? `Your account has been suspended: ${user.ban_reason}`
          : 'Your account has been suspended.',
      });
    }

    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET as string, { expiresIn: '7d' });

    res.json({
  success: true,
  user: { id: user.id, name: user.name, email: user.email, profile_picture: user.profile_picture },
  token,
});
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
};