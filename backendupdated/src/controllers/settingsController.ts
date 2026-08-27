import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import { getSettings, updateSettings, updateWakeTime } from '../models/settingsModel';

export const fetchSettings = async (req: AuthRequest, res: Response) => {
  try {
    const settings = await getSettings(req.userId!);
    res.json({ success: true, settings });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
};

export const saveSettings = async (req: AuthRequest, res: Response) => {
  try {
    const { reminderEnabled, soundEnabled, darkMode } = req.body;
    const settings = await updateSettings(req.userId!, reminderEnabled, soundEnabled, darkMode);
    res.json({ success: true, settings });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
};

export const saveWakeTime = async (req: AuthRequest, res: Response) => {
  try {
    const { wakeTime } = req.body;
    const user = await updateWakeTime(req.userId!, wakeTime);
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
};