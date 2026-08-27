import { Request, Response } from 'express';
import {
  getHowItWorksSteps,
  createHowItWorksStep,
  updateHowItWorksStep,
  deleteHowItWorksStep,
  reorderHowItWorksSteps,
  getFaqs,
  createFaq,
  updateFaq,
  deleteFaq,
  reorderFaqs,
  getAllBlogPosts,
  getBlogPostById,
  getPublishedBlogPosts,
  getPublishedBlogPostBySlug,
  createBlogPost,
  updateBlogPost,
  deleteBlogPost,
} from '../models/cmsModel';

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const isUniqueViolation = (err: unknown): boolean =>
  Boolean(err && typeof err === 'object' && (err as { code?: string }).code === '23505');

// Basic guard against obviously dangerous markup from the WYSIWYG editor —
// this is an authenticated admin-only editor, but we still never want
// <script>/<style> tags or inline event handlers making it into stored HTML.
const sanitizeHtml = (html: unknown): string => {
  if (typeof html !== 'string') return '';
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/\son\w+="[^"]*"/gi, '')
    .replace(/\son\w+='[^']*'/gi, '')
    .trim();
};

// ============================================================
// Admin: How It Works steps
// ============================================================

export const getHowItWorksStepsHandler = async (req: Request, res: Response) => {
  try {
    const steps = await getHowItWorksSteps();
    res.json({ success: true, steps });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
};

export const createHowItWorksStepHandler = async (req: Request, res: Response) => {
  try {
    const { title, description } = req.body;
    if (!title || !description) {
      return res.status(400).json({ success: false, message: 'Title and description are required' });
    }
    const step = await createHowItWorksStep(title.trim(), description.trim());
    res.json({ success: true, step });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
};

export const updateHowItWorksStepHandler = async (req: Request, res: Response) => {
  try {
    const { title, description } = req.body;
    if (!title || !description) {
      return res.status(400).json({ success: false, message: 'Title and description are required' });
    }
    const step = await updateHowItWorksStep(Number(req.params.id), title.trim(), description.trim());
    if (!step) {
      return res.status(404).json({ success: false, message: 'Step not found' });
    }
    res.json({ success: true, step });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
};

export const deleteHowItWorksStepHandler = async (req: Request, res: Response) => {
  try {
    const deleted = await deleteHowItWorksStep(Number(req.params.id));
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Step not found' });
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
};

export const reorderHowItWorksStepsHandler = async (req: Request, res: Response) => {
  try {
    const { orderedIds } = req.body;
    if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
      return res.status(400).json({ success: false, message: 'orderedIds must be a non-empty array' });
    }
    const steps = await reorderHowItWorksSteps(orderedIds.map(Number));
    res.json({ success: true, steps });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
};

// ============================================================
// Admin: FAQs
// ============================================================

export const getFaqsHandler = async (req: Request, res: Response) => {
  try {
    const faqs = await getFaqs();
    res.json({ success: true, faqs });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
};

export const createFaqHandler = async (req: Request, res: Response) => {
  try {
    const { question, answer } = req.body;
    if (!question || !answer) {
      return res.status(400).json({ success: false, message: 'Question and answer are required' });
    }
    const faq = await createFaq(question.trim(), answer.trim());
    res.json({ success: true, faq });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
};

export const updateFaqHandler = async (req: Request, res: Response) => {
  try {
    const { question, answer } = req.body;
    if (!question || !answer) {
      return res.status(400).json({ success: false, message: 'Question and answer are required' });
    }
    const faq = await updateFaq(Number(req.params.id), question.trim(), answer.trim());
    if (!faq) {
      return res.status(404).json({ success: false, message: 'FAQ not found' });
    }
    res.json({ success: true, faq });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
};

export const deleteFaqHandler = async (req: Request, res: Response) => {
  try {
    const deleted = await deleteFaq(Number(req.params.id));
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'FAQ not found' });
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
};

export const reorderFaqsHandler = async (req: Request, res: Response) => {
  try {
    const { orderedIds } = req.body;
    if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
      return res.status(400).json({ success: false, message: 'orderedIds must be a non-empty array' });
    }
    const faqs = await reorderFaqs(orderedIds.map(Number));
    res.json({ success: true, faqs });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
};

// ============================================================
// Admin: Blog cover image upload (from desktop)
// ============================================================

export const uploadBlogImageHandler = async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No image uploaded' });
    }
    const relativePath = `/${req.file.path.replace(/\\/g, '/')}`;
    const url = `${req.protocol}://${req.get('host')}${relativePath}`;
    res.json({ success: true, url });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
};

// ============================================================
// Admin: Blog posts
// ============================================================

export const getBlogPostsHandler = async (req: Request, res: Response) => {
  try {
    const posts = await getAllBlogPosts();
    res.json({ success: true, posts });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
};

export const getBlogPostHandler = async (req: Request, res: Response) => {
  try {
    const post = await getBlogPostById(Number(req.params.id));
    if (!post) {
      return res.status(404).json({ success: false, message: 'Blog post not found' });
    }
    res.json({ success: true, post });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
};

export const createBlogPostHandler = async (req: Request, res: Response) => {
  try {
    const { title, excerpt, category, image, author, authorRole, readTime, content, isPublished } = req.body;
    let { slug } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, message: 'Title is required' });
    }
    slug = slug && slug.trim() ? slugify(slug) : slugify(title);
    if (!slug) {
      return res.status(400).json({ success: false, message: 'Could not generate a valid slug from the title' });
    }

    const post = await createBlogPost({
      slug,
      title: title.trim(),
      excerpt: (excerpt || '').trim(),
      category: (category || '').trim(),
      image: (image || '').trim(),
      author: (author || '').trim(),
      authorRole: (authorRole || '').trim(),
      readTime: (readTime || '').trim(),
      content: sanitizeHtml(content),
      isPublished: isPublished !== false,
    });
    res.json({ success: true, post });
  } catch (err) {
    if (isUniqueViolation(err)) {
      return res.status(409).json({ success: false, message: 'A blog post with this slug already exists.' });
    }
    res.status(500).json({ success: false, message: (err as Error).message });
  }
};

export const updateBlogPostHandler = async (req: Request, res: Response) => {
  try {
    const { title, excerpt, category, image, author, authorRole, readTime, content, isPublished } = req.body;
    let { slug } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, message: 'Title is required' });
    }
    slug = slug && slug.trim() ? slugify(slug) : slugify(title);
    if (!slug) {
      return res.status(400).json({ success: false, message: 'Could not generate a valid slug from the title' });
    }

    const post = await updateBlogPost(Number(req.params.id), {
      slug,
      title: title.trim(),
      excerpt: (excerpt || '').trim(),
      category: (category || '').trim(),
      image: (image || '').trim(),
      author: (author || '').trim(),
      authorRole: (authorRole || '').trim(),
      readTime: (readTime || '').trim(),
      content: sanitizeHtml(content),
      isPublished: isPublished !== false,
    });
    if (!post) {
      return res.status(404).json({ success: false, message: 'Blog post not found' });
    }
    res.json({ success: true, post });
  } catch (err) {
    if (isUniqueViolation(err)) {
      return res.status(409).json({ success: false, message: 'A blog post with this slug already exists.' });
    }
    res.status(500).json({ success: false, message: (err as Error).message });
  }
};

export const deleteBlogPostHandler = async (req: Request, res: Response) => {
  try {
    const deleted = await deleteBlogPost(Number(req.params.id));
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Blog post not found' });
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
};

// ============================================================
// Public (no auth) — consumed by the marketing website
// ============================================================

export const getPublicHowItWorksHandler = async (req: Request, res: Response) => {
  try {
    const steps = await getHowItWorksSteps();
    res.json({ success: true, steps });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
};

export const getPublicFaqsHandler = async (req: Request, res: Response) => {
  try {
    const faqs = await getFaqs();
    res.json({ success: true, faqs });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
};

export const getPublicBlogPostsHandler = async (req: Request, res: Response) => {
  try {
    const posts = await getPublishedBlogPosts();
    res.json({ success: true, posts });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
};

export const getPublicBlogPostHandler = async (req: Request, res: Response) => {
  try {
    const post = await getPublishedBlogPostBySlug(req.params.slug as string);
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }
    res.json({ success: true, post });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
};