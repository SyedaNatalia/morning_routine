import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { pool } from './config/db';
import authRoutes from './routes/authRoutes';
import routineRoutes from './routes/routineRoutes';
import settingsRoutes from './routes/settingsRoutes';
import notificationRoutes from './routes/notificationRoutes';
import adminRoutes from './routes/adminRoutes';
import publicRoutes from './routes/publicRoutes';


dotenv.config();

const app = express();

const ALLOWED_ORIGINS = [
  'http://localhost:5173', // Vite admin dashboard (local dev)
  'http://localhost:5174', // Vite marketing site / sunrise-app (local dev, if admin is also running on 5173)
  'http://localhost:4173', // Vite preview (admin)
  'http://localhost:4174', // Vite preview (marketing site)
];
const NGROK_ORIGIN_PATTERN = /^https:\/\/[a-z0-9-]+\.ngrok-free\.(app|dev)$/;
// Flutter web dev server (flutter run -d chrome) picks a random port every run,
// so we allow any localhost/127.0.0.1 port in development.
const LOCALHOST_ORIGIN_PATTERN = /^https?:\/\/(localhost|127\.0\.0\.1):\d+$/;

app.use(cors({
  origin: (origin, callback) => {
    // Requests with no Origin header (curl, mobile app native HTTP clients) are always allowed.
    if (
      !origin ||
      ALLOWED_ORIGINS.includes(origin) ||
      NGROK_ORIGIN_PATTERN.test(origin) ||
      LOCALHOST_ORIGIN_PATTERN.test(origin)
    ) {
      return callback(null, true);
    }
    callback(new Error(`Not allowed by CORS: ${origin}`));
  },
  credentials: true,
}));
app.use(express.json());
app.use('/uploads', express.static('uploads'));

app.get('/', (req, res) => {
  res.send('Backend is running!');
});

app.get('/test-db', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');
    res.json({ success: true, time: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

app.use('/auth', authRoutes);
app.use('/routines', routineRoutes);
app.use('/settings', settingsRoutes);
app.use('/notifications', notificationRoutes);
app.use('/admin', adminRoutes);
app.use('/public', publicRoutes);

// Global error handler — Every error goes to JSON not to HTML
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Server error:', err.message);
  res.status(500).json({ success: false, message: err.message });
});

const PORT = process.env.PORT || 5000;
app.listen(Number(PORT), '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});