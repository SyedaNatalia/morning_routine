import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import {
  getTemplates,
  getUserRoutines,
  createRoutine,
  getRoutineActivities,
  addActivity,
  setActiveRoutine,
} from '../models/routineModel';

export const fetchTemplates = async (req: AuthRequest, res: Response) => {
  try {
    const templates = await getTemplates();

    const withActivities = await Promise.all(
      templates.map(async (t) => ({
        ...t,
        activities: await getRoutineActivities(t.id),
      }))
    );
    res.json({ success: true, templates: withActivities });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
};

export const fetchUserRoutines = async (req: AuthRequest, res: Response) => {
  try {
    const routines = await getUserRoutines(req.userId!);
    const withActivities = await Promise.all(
      routines.map(async (r) => ({
        ...r,
        activities: await getRoutineActivities(r.id),
      }))
    );
    res.json({ success: true, routines: withActivities });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
};

export const createNewRoutine = async (req: AuthRequest, res: Response) => {
  try {
    const { title, description, icon, color, activities } = req.body;

    if (!title) {
      return res.status(400).json({ success: false, message: 'Title is required' });
    }

    const routine = await createRoutine(req.userId!, title, description, icon, color);

    // agar activities bhi bheji hain sath, unhein bhi add karo
    const savedActivities = [];
    if (activities && Array.isArray(activities)) {
      for (let i = 0; i < activities.length; i++) {
        const a = activities[i];
        const saved = await addActivity(routine.id, a.name, a.durationMinutes, a.icon, i);
        savedActivities.push(saved);
      }
    }

    res.status(201).json({ success: true, routine: { ...routine, activities: savedActivities } });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
};

export const activateRoutine = async (req: AuthRequest, res: Response) => {
  try {
    const routineId = req.params.routineId as string;
    const routine = await setActiveRoutine(req.userId!, parseInt(routineId));
    res.json({ success: true, routine });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
};