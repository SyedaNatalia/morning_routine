import { Router } from 'express';
import { verifyToken } from '../middleware/authMiddleware';
import { fetchSettings, saveSettings, saveWakeTime } from '../controllers/settingsController';

const router = Router();

router.get('/', verifyToken, fetchSettings);
router.put('/', verifyToken, saveSettings);
router.put('/wake-time', verifyToken, saveWakeTime);

export default router;