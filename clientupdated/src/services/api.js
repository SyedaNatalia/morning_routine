const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

async function request(path) {
  const res = await fetch(`${BASE_URL}${path}`);
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.message || 'Request failed');
  }
  return data;
}

export async function fetchHowItWorksSteps() {
  const data = await request('/public/how-it-works');
  return data.steps;
}

export async function fetchFaqs() {
  const data = await request('/public/faqs');
  return data.faqs;
}

// Normalizes the API's blog post shape to what BlogCard / Blog / BlogPost already expect.
function normalizePost(post) {
  return {
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt,
    category: post.category,
    image: post.image,
    date: post.publishedAt,
    readTime: post.readTime,
    author: post.author,
    authorRole: post.authorRole,
    content: post.content,
  };
}

export async function fetchBlogPosts() {
  const data = await request('/public/blogs');
  return data.posts.map(normalizePost);
}

export async function fetchBlogPostBySlug(slug) {
  const data = await request(`/public/blogs/${slug}`);
  return normalizePost(data.post);
}
