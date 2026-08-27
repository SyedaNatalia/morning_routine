import { pool } from '../config/db';

// ============================================================
// How It Works steps
// ============================================================

export const getHowItWorksSteps = async () => {
  const result = await pool.query(
    'SELECT id, title, description, order_index FROM how_it_works_steps ORDER BY order_index ASC, id ASC'
  );
  return result.rows;
};

export const createHowItWorksStep = async (title: string, description: string) => {
  const result = await pool.query(
    `INSERT INTO how_it_works_steps (title, description, order_index)
     VALUES ($1, $2, (SELECT COALESCE(MAX(order_index), -1) + 1 FROM how_it_works_steps))
     RETURNING id, title, description, order_index`,
    [title, description]
  );
  return result.rows[0];
};

export const updateHowItWorksStep = async (id: number, title: string, description: string) => {
  const result = await pool.query(
    `UPDATE how_it_works_steps SET title = $1, description = $2, updated_at = NOW()
     WHERE id = $3 RETURNING id, title, description, order_index`,
    [title, description, id]
  );
  return result.rows[0];
};

export const deleteHowItWorksStep = async (id: number) => {
  const result = await pool.query('DELETE FROM how_it_works_steps WHERE id = $1 RETURNING id', [id]);
  return result.rows.length > 0;
};

export const reorderHowItWorksSteps = async (orderedIds: number[]) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    for (let i = 0; i < orderedIds.length; i++) {
      await client.query('UPDATE how_it_works_steps SET order_index = $1 WHERE id = $2', [i, orderedIds[i]]);
    }
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
  return getHowItWorksSteps();
};

// ============================================================
// FAQs
// ============================================================

export const getFaqs = async () => {
  const result = await pool.query(
    'SELECT id, question, answer, order_index FROM faqs ORDER BY order_index ASC, id ASC'
  );
  return result.rows;
};

export const createFaq = async (question: string, answer: string) => {
  const result = await pool.query(
    `INSERT INTO faqs (question, answer, order_index)
     VALUES ($1, $2, (SELECT COALESCE(MAX(order_index), -1) + 1 FROM faqs))
     RETURNING id, question, answer, order_index`,
    [question, answer]
  );
  return result.rows[0];
};

export const updateFaq = async (id: number, question: string, answer: string) => {
  const result = await pool.query(
    `UPDATE faqs SET question = $1, answer = $2, updated_at = NOW()
     WHERE id = $3 RETURNING id, question, answer, order_index`,
    [question, answer, id]
  );
  return result.rows[0];
};

export const deleteFaq = async (id: number) => {
  const result = await pool.query('DELETE FROM faqs WHERE id = $1 RETURNING id', [id]);
  return result.rows.length > 0;
};

export const reorderFaqs = async (orderedIds: number[]) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    for (let i = 0; i < orderedIds.length; i++) {
      await client.query('UPDATE faqs SET order_index = $1 WHERE id = $2', [i, orderedIds[i]]);
    }
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
  return getFaqs();
};

// ============================================================
// Blog posts
// ============================================================

export interface BlogContentBlock {
  type: 'p' | 'h2';
  text: string;
}

export interface BlogPostInput {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  image: string;
  author: string;
  authorRole: string;
  readTime: string;
  content: string; // raw HTML from the admin WYSIWYG editor
  isPublished: boolean;
}

const BLOG_LIST_COLUMNS = `
  id, slug, title, excerpt, category, image, author, author_role AS "authorRole",
  read_time AS "readTime", is_published AS "isPublished", published_at AS "publishedAt",
  created_at AS "createdAt", updated_at AS "updatedAt"
`;

const BLOG_FULL_COLUMNS = `${BLOG_LIST_COLUMNS}, content`;

// All posts, including drafts — for the admin dashboard.
export const getAllBlogPosts = async () => {
  const result = await pool.query(
    `SELECT ${BLOG_LIST_COLUMNS} FROM blog_posts ORDER BY published_at DESC, id DESC`
  );
  return result.rows;
};

export const getBlogPostById = async (id: number) => {
  const result = await pool.query(`SELECT ${BLOG_FULL_COLUMNS} FROM blog_posts WHERE id = $1`, [id]);
  return result.rows[0];
};

// Published only, ordered newest first — for the public marketing site.
export const getPublishedBlogPosts = async () => {
  const result = await pool.query(
    `SELECT ${BLOG_LIST_COLUMNS} FROM blog_posts WHERE is_published = true ORDER BY published_at DESC, id DESC`
  );
  return result.rows;
};

export const getPublishedBlogPostBySlug = async (slug: string) => {
  const result = await pool.query(
    `SELECT ${BLOG_FULL_COLUMNS} FROM blog_posts WHERE slug = $1 AND is_published = true`,
    [slug]
  );
  return result.rows[0];
};

export const createBlogPost = async (data: BlogPostInput) => {
  const result = await pool.query(
    `INSERT INTO blog_posts
       (slug, title, excerpt, category, image, author, author_role, read_time, content, is_published, published_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW())
     RETURNING ${BLOG_FULL_COLUMNS}`,
    [
      data.slug,
      data.title,
      data.excerpt,
      data.category,
      data.image,
      data.author,
      data.authorRole,
      data.readTime,
      data.content,
      data.isPublished,
    ]
  );
  return result.rows[0];
};

export const updateBlogPost = async (id: number, data: BlogPostInput) => {
  const result = await pool.query(
    `UPDATE blog_posts SET
       slug = $1, title = $2, excerpt = $3, category = $4, image = $5,
       author = $6, author_role = $7, read_time = $8, content = $9,
       is_published = $10, updated_at = NOW()
     WHERE id = $11
     RETURNING ${BLOG_FULL_COLUMNS}`,
    [
      data.slug,
      data.title,
      data.excerpt,
      data.category,
      data.image,
      data.author,
      data.authorRole,
      data.readTime,
      data.content,
      data.isPublished,
      id,
    ]
  );
  return result.rows[0];
};

export const deleteBlogPost = async (id: number) => {
  const result = await pool.query('DELETE FROM blog_posts WHERE id = $1 RETURNING id', [id]);
  return result.rows.length > 0;
};
