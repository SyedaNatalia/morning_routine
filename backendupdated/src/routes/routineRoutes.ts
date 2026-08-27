import { Router } from 'express';
import { verifyToken } from '../middleware/authMiddleware';
import {
  fetchTemplates,
  fetchUserRoutines,
  createNewRoutine,
  activateRoutine,
} from '../controllers/routineController';
import { completeActivity, fetchHistory, fetchStreak } from '../controllers/completionController';

const router = Router();

router.get('/templates', verifyToken, fetchTemplates);
router.get('/my-routines', verifyToken, fetchUserRoutines);
router.post('/', verifyToken, createNewRoutine);
router.patch('/:routineId/activate', verifyToken, activateRoutine);

router.post('/complete-activity', verifyToken, completeActivity);
router.get('/history', verifyToken, fetchHistory);
router.get('/streak', verifyToken, fetchStreak);

export default router;