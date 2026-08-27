const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function getToken() {
  return localStorage.getItem('adminToken');
}

async function request(path, options = {}) {
  const token = getToken();
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  const data = await res.json();
  if (res.status === 401 || res.status === 403) {
    localStorage.removeItem('adminToken');
  }
  return data;
}

// Separate from request() because file uploads must NOT set Content-Type:
// application/json — the browser needs to set its own multipart boundary.
async function uploadFile(path, file, fieldName = 'image') {
  const token = getToken();
  const formData = new FormData();
  formData.append(fieldName, file);
  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: formData,
  });
  const data = await res.json();
  if (res.status === 401 || res.status === 403) {
    localStorage.removeItem('adminToken');
  }
  return data;
}

export const api = {
  login: (username, password) =>
    request('/admin/login', { method: 'POST', body: JSON.stringify({ username, password }) }),
  getStats: () => request('/admin/stats'),
  getUsers: () => request('/admin/users'),
  getUserDetail: (id) => request(`/admin/users/${id}`),
  deleteUser: (id) => request(`/admin/users/${id}`, { method: 'DELETE' }),
  banUser: (id, reason) =>
    request(`/admin/users/${id}/ban`, { method: 'PUT', body: JSON.stringify({ reason }) }),
  unbanUser: (id) => request(`/admin/users/${id}/unban`, { method: 'PUT' }),
  getRoutines: () => request('/admin/routines'),
  createTemplate: (template) =>
    request('/admin/routines', { method: 'POST', body: JSON.stringify(template) }),
  getTemplate: (id) => request(`/admin/routines/${id}`),
  updateTemplate: (id, template) =>
    request(`/admin/routines/${id}`, { method: 'PUT', body: JSON.stringify(template) }),
  deleteTemplate: (id) => request(`/admin/routines/${id}`, { method: 'DELETE' }),
  getActivityLog: () => request('/admin/activity-log'),
  getEmailSettings: () => request('/admin/email-settings'),
  updateEmailSettings: (settings) =>
    request('/admin/email-settings', { method: 'PUT', body: JSON.stringify(settings) }),
  testEmailSettings: (toEmail) =>
    request('/admin/email-settings/test', { method: 'POST', body: JSON.stringify({ toEmail }) }),
  getEmailTemplates: () => request('/admin/email-templates'),
  getEmailTemplate: (key) => request(`/admin/email-templates/${key}`),
  updateEmailTemplate: (key, subject, html_body) =>
    request(`/admin/email-templates/${key}`, { method: 'PUT', body: JSON.stringify({ subject, html_body }) }),
  resetEmailTemplate: (key) => request(`/admin/email-templates/${key}/reset`, { method: 'POST' }),
  previewEmailTemplate: (key, toEmail) =>
    request(`/admin/email-templates/${key}/preview`, { method: 'POST', body: JSON.stringify({ toEmail }) }),

  // How It Works steps
  getHowItWorksSteps: () => request('/admin/how-it-works'),
  createHowItWorksStep: (step) => request('/admin/how-it-works', { method: 'POST', body: JSON.stringify(step) }),
  updateHowItWorksStep: (id, step) =>
    request(`/admin/how-it-works/${id}`, { method: 'PUT', body: JSON.stringify(step) }),
  deleteHowItWorksStep: (id) => request(`/admin/how-it-works/${id}`, { method: 'DELETE' }),
  reorderHowItWorksSteps: (orderedIds) =>
    request('/admin/how-it-works/reorder', { method: 'PUT', body: JSON.stringify({ orderedIds }) }),

  // FAQs
  getFaqs: () => request('/admin/faqs'),
  createFaq: (faq) => request('/admin/faqs', { method: 'POST', body: JSON.stringify(faq) }),
  updateFaq: (id, faq) => request(`/admin/faqs/${id}`, { method: 'PUT', body: JSON.stringify(faq) }),
  deleteFaq: (id) => request(`/admin/faqs/${id}`, { method: 'DELETE' }),
  reorderFaqs: (orderedIds) => request('/admin/faqs/reorder', { method: 'PUT', body: JSON.stringify({ orderedIds }) }),

  // Blog posts
  getBlogPosts: () => request('/admin/blogs'),
  getBlogPost: (id) => request(`/admin/blogs/${id}`),
  createBlogPost: (post) => request('/admin/blogs', { method: 'POST', body: JSON.stringify(post) }),
  updateBlogPost: (id, post) => request(`/admin/blogs/${id}`, { method: 'PUT', body: JSON.stringify(post) }),
  deleteBlogPost: (id) => request(`/admin/blogs/${id}`, { method: 'DELETE' }),
  uploadBlogImage: (file) => uploadFile('/admin/blogs/upload-image', file),
};

export function imageUrl(path) {
  if (!path) return null;
  return `${BASE_URL}/${path}`;
}