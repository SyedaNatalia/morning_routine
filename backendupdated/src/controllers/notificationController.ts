import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import {
  getNotifications,
  createNotification,
  markAsRead,
  markAllAsRead,
  deleteNotification,
} from '../models/notificationModel';

export const fetchNotifications = async (req: AuthRequest, res: Response) => {
  try {
    const notifications = await getNotifications(req.userId!);
    res.json({ success: true, notifications });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
};

export const addNotification = async (req: AuthRequest, res: Response) => {
  try {
    const { title, subtitle, type } = req.body;
    if (!title) {
      return res.status(400).json({ success: false, message: 'Title is required' });
    }
    const notification = await createNotification(req.userId!, title, subtitle || '', type || 'general');
    res.status(201).json({ success: true, notification });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
};

export const markNotificationRead = async (req: AuthRequest, res: Response) => {
  try {
    const id = req.params.id as string;
    const notification = await markAsRead(parseInt(id), req.userId!);
    res.json({ success: true, notification });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
};

export const markAllNotificationsRead = async (req: AuthRequest, res: Response) => {
  try {
    await markAllAsRead(req.userId!);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
};

export const removeNotification = async (req: AuthRequest, res: Response) => {
  try {
    const id = req.params.id as string;
    await deleteNotification(parseInt(id), req.userId!);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
};