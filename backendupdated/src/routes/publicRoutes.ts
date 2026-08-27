import { Router } from 'express';
import {
  getPublicHowItWorksHandler,
  getPublicFaqsHandler,
  getPublicBlogPostsHandler,
  getPublicBlogPostHandler,
} from '../controllers/cmsController';

const router = Router();

// These power the marketing website (sunrise-app) and require no auth —
// they only ever expose published, public-facing content.
router.get('/how-it-works', getPublicHowItWorksHandler);
router.get('/faqs', getPublicFaqsHandler);
router.get('/blogs', getPublicBlogPostsHandler);
router.get('/blogs/:slug', getPublicBlogPostHandler);

export default router;
