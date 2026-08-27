import { Router } from 'express';
import { signup, login, updateProfile, uploadProfilePicture, forgotPassword, resetPassword } from '../controllers/authController';
import { verifyToken, AuthRequest } from '../middleware/authMiddleware';
import { upload } from '../config/multer';

const router = Router();

router.post('/signup', signup);
router.post('/login', login);
router.put('/profile', verifyToken, updateProfile);
router.post('/profile-picture', verifyToken, upload.single('image'), uploadProfilePicture);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

router.get('/profile', verifyToken, (req: AuthRequest, res) => {
  res.json({ success: true, message: 'You are authenticated!', userId: req.userId });
});

export default router;