import { Router } from 'express';
import {
  adminLogin,
  getStats,
  getActivityLog,
  getUsers,
  getUserDetail,
  deleteUser,
  banUser,
  unbanUser,
  getRoutines,
  getTemplate,
  createTemplate,
  updateTemplate,
  deleteTemplate,
  getEmailSettingsHandler,
  updateEmailSettingsHandler,
  testEmailSettingsHandler,
  getEmailTemplatesHandler,
  getEmailTemplateHandler,
  updateEmailTemplateHandler,
  resetEmailTemplateHandler,
  previewEmailTemplateHandler,
} from '../controllers/adminController';
import {
  getHowItWorksStepsHandler,
  createHowItWorksStepHandler,
  updateHowItWorksStepHandler,
  deleteHowItWorksStepHandler,
  reorderHowItWorksStepsHandler,
  getFaqsHandler,
  createFaqHandler,
  updateFaqHandler,
  deleteFaqHandler,
  reorderFaqsHandler,
  getBlogPostsHandler,
  getBlogPostHandler,
  createBlogPostHandler,
  updateBlogPostHandler,
  deleteBlogPostHandler,
  uploadBlogImageHandler,
} from '../controllers/cmsController';
import { verifyAdmin } from '../middleware/adminMiddleware';
import { uploadBlogImage } from '../config/multer';

const router = Router();

// Auth
router.post('/login', adminLogin);

// Dashboard
router.get('/stats', verifyAdmin, getStats);
router.get('/activity-log', verifyAdmin, getActivityLog);

// Users
router.get('/users', verifyAdmin, getUsers);
router.get('/users/:id', verifyAdmin, getUserDetail);
router.delete('/users/:id', verifyAdmin, deleteUser);
router.put('/users/:id/ban', verifyAdmin, banUser);
router.put('/users/:id/unban', verifyAdmin, unbanUser);

// Routines & global templates
router.get('/routines', verifyAdmin, getRoutines);
router.post('/routines', verifyAdmin, createTemplate);
router.get('/routines/:id', verifyAdmin, getTemplate);
router.put('/routines/:id', verifyAdmin, updateTemplate);
router.delete('/routines/:id', verifyAdmin, deleteTemplate);

// Email settings
router.get('/email-settings', verifyAdmin, getEmailSettingsHandler);
router.put('/email-settings', verifyAdmin, updateEmailSettingsHandler);
router.post('/email-settings/test', verifyAdmin, testEmailSettingsHandler);

// Email templates
router.get('/email-templates', verifyAdmin, getEmailTemplatesHandler);
router.get('/email-templates/:key', verifyAdmin, getEmailTemplateHandler);
router.put('/email-templates/:key', verifyAdmin, updateEmailTemplateHandler);
router.post('/email-templates/:key/reset', verifyAdmin, resetEmailTemplateHandler);
router.post('/email-templates/:key/preview', verifyAdmin, previewEmailTemplateHandler);

// CMS: How It Works steps (marketing website)
router.get('/how-it-works', verifyAdmin, getHowItWorksStepsHandler);
router.post('/how-it-works', verifyAdmin, createHowItWorksStepHandler);
router.put('/how-it-works/reorder', verifyAdmin, reorderHowItWorksStepsHandler);
router.put('/how-it-works/:id', verifyAdmin, updateHowItWorksStepHandler);
router.delete('/how-it-works/:id', verifyAdmin, deleteHowItWorksStepHandler);

// CMS: FAQs (marketing website)
router.get('/faqs', verifyAdmin, getFaqsHandler);
router.post('/faqs', verifyAdmin, createFaqHandler);
router.put('/faqs/reorder', verifyAdmin, reorderFaqsHandler);
router.put('/faqs/:id', verifyAdmin, updateFaqHandler);
router.delete('/faqs/:id', verifyAdmin, deleteFaqHandler);

// CMS: Blog posts (marketing website)
router.get('/blogs', verifyAdmin, getBlogPostsHandler);
router.post('/blogs', verifyAdmin, createBlogPostHandler);
router.post('/blogs/upload-image', verifyAdmin, uploadBlogImage.single('image'), uploadBlogImageHandler);
router.get('/blogs/:id', verifyAdmin, getBlogPostHandler);
router.put('/blogs/:id', verifyAdmin, updateBlogPostHandler);
router.delete('/blogs/:id', verifyAdmin, deleteBlogPostHandler);

export default router;