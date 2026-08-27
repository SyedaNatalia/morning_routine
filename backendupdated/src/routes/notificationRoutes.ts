import { Router } from 'express';
import { verifyToken } from '../middleware/authMiddleware';
import {
  fetchNotifications,
  addNotification,
  markNotificationRead,
  markAllNotificationsRead,
  removeNotification,
} from '../controllers/notificationController';

const router = Router();

router.get('/', verifyToken, fetchNotifications);
router.post('/', verifyToken, addNotification);
router.patch('/:id/read', verifyToken, markNotificationRead);
router.patch('/read-all', verifyToken, markAllNotificationsRead);
router.delete('/:id', verifyToken, removeNotification);

export default router;