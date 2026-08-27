import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import { markActivityComplete, getHistoryByMonth, getStreak } from '../models/completionModel';

export const completeActivity = async (req: AuthRequest, res: Response) => {
  try {
    const { activityId, routineId } = req.body;

    if (!activityId || !routineId) {
      return res.status(400).json({ success: false, message: 'activityId and routineId are required' });
    }

    const completion = await markActivityComplete(req.userId!, activityId, routineId);
    res.status(201).json({ success: true, completion });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
};

export const fetchHistory = async (req: AuthRequest, res: Response) => {
  try {
    const { year, month } = req.query;
    const history = await getHistoryByMonth(
      req.userId!,
      parseInt(year as string),
      parseInt(month as string)
    );
    res.json({ success: true, history });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
};

export const fetchStreak = async (req: AuthRequest, res: Response) => {
  try {
    const dates = await getStreak(req.userId!);
    res.json({ success: true, dates });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
};