import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { Loading, ErrorState } from '../components/StateMessage';
import RichTextEditor from '../components/RichTextEditor';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

const CATEGORY_OPTIONS = ['Research', 'Habits', 'Wellness', 'Product'];

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function BlogFormModal({ postId, onClose, onSaved }) {
  const toast = useToast();
  const isEdit = Boolean(postId);
  const [loading, setLoading] = useState(isEdit);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [excerpt, setExcerpt] = useState('');
  const [category, setCategory] = useState('Habits');
  const [image, setImage] = useState('');
  const [author, setAuthor] = useState('');
  const [authorRole, setAuthorRole] = useState('');
  const [readTime, setReadTime] = useState('5 min read');
  const [isPublished, setIsPublished] = useState(true);
  const [content, setContent] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    let mounted = true;
    api.getBlogPost(postId).then((res) => {
      if (!mounted) return;
      if (res.success) {
        const p = res.post;
        setTitle(p.title || '');
        setSlug(p.slug || '');
        setSlugTouched(true);
        setExcerpt(p.excerpt || '');
        setCategory(p.category || 'Habits');
        setImage(p.image || '');
        setAuthor(p.author || '');
        setAuthorRole(p.authorRole || '');
        setReadTime(p.readTime || '5 min read');
        setIsPublished(p.isPublished !== false);
        setContent(p.content || '');
      } else {
        toast.error(res.message || 'Failed to load blog post.');
        onClose();
      }
      setLoading(false);
    });
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [postId]);

  const handleTitleChange = (e) => {
    const value = e.target.value;
    setTitle(value);
    if (!slugTouched) setSlug(slugify(value));
  };

  const handleSlugChange = (e) => {
    setSlugTouched(true);
    setSlug(e.target.value);
  };

  const handleImageFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow re-selecting the same file later
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please choose an image file.');
      return;
    }
    setUploadingImage(true);
    try {
      const res = await api.uploadBlogImage(file);
      if (res.success) {
        setImage(res.url);
        toast.success('Image uploaded.');
      } else {
        toast.error(res.message || 'Failed to upload image.');
      }
    } catch (err) {
      toast.error('Network error could not upload image.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error('Give the post a title.');
      return;
    }
    const plainText = content.replace(/<[^>]*>/g, '').trim();
    if (!plainText) {
      toast.error('Add some content to the post.');
      return;
    }

    const payload = {
      title: title.trim(),
      slug: slug.trim() || slugify(title),
      excerpt: excerpt.trim(),
      category: category.trim(),
      image: image.trim(),
      author: author.trim(),
      authorRole: authorRole.trim(),
      readTime: readTime.trim(),
      isPublished,
      content,
    };

    setSaving(true);
    try {
      const res = isEdit ? await api.updateBlogPost(postId, payload) : await api.createBlogPost(payload);
      if (res.success) {
        toast.success(isEdit ? 'Post updated.' : 'Post created.');
        onSaved();
        onClose();
      } else {
        toast.error(res.message || `Failed to ${isEdit ? 'update' : 'create'} post.`);
      }
    } catch (err) {
      toast.error(`Network error could not ${isEdit ? 'update' : 'create'} post.`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 760 }}>
        <div className="modal-head">
          <div className="panel-title">{isEdit ? 'Edit Blog Post' : 'New Blog Post'}</div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          {loading ? (
            <Loading />
          ) : (
            <form onSubmit={handleSubmit}>
              <label className="field-label">Title</label>
              <input
                className="field-input"
                type="text"
                placeholder="e.g. The Science of Morning Routines"
                value={title}
                onChange={handleTitleChange}
                required
              />

              <label className="field-label">Cover Image</label>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <input
                  className="field-input"
                  style={{ marginBottom: 0, flex: 1 }}
                  type="text"
                  placeholder="Paste an image URL, or upload from your desktop →"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                />
                <label className="btn" style={{ whiteSpace: 'nowrap', cursor: uploadingImage ? 'default' : 'pointer' }}>
                  {uploadingImage ? 'Uploading…' : 'Upload from desktop'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageFileChange}
                    disabled={uploadingImage}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>
              {image && (
                <img
                  src={image}
                  alt="Cover preview"
                  style={{ marginTop: 10, marginBottom: 4, width: '100%', maxHeight: 160, objectFit: 'cover', borderRadius: 10, border: '1px solid var(--border)' }}
                  onError={(e) => { e.currentTarget.style.display = 'none'; }}
                  onLoad={(e) => { e.currentTarget.style.display = 'block'; }}
                />
              )}
              <p className="settings-hint" style={{ marginTop: image ? 4 : 8, marginBottom: 16 }}>
                Upload a file from your computer, or paste a public image URL — either works.
              </p>

              <div className="detail-section-title" style={{ marginTop: 24 }}>Content</div>
              <RichTextEditor value={content} onChange={setContent} placeholder="Write the post…" />

              <div className="settings-actions" style={{ marginTop: 20 }}>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Post'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Blogs() {
  const toast = useToast();
  const [posts, setPosts] = useState([]);
  const [status, setStatus] = useState('loading');
  const [showCreate, setShowCreate] = useState(false);
  const [editPostId, setEditPostId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const load = async () => {
    setStatus('loading');
    try {
      const res = await api.getBlogPosts();
      if (res.success) {
        setPosts(res.posts);
        setStatus('ready');
      } else {
        setStatus('error');
      }
    } catch (e) {
      setStatus('error');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      const res = await api.deleteBlogPost(id);
      if (res.success) {
        toast.success('Post deleted.');
        setPosts((prev) => prev.filter((p) => p.id !== id));
      } else {
        toast.error(res.message || 'Failed to delete post.');
      }
    } catch (e) {
      toast.error('Network error could not delete post.');
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  };

  return (
    <Layout title="Blog" subtitle="Create, edit, and publish articles shown on the marketing site's journal">
      {status === 'loading' && <Loading />}
      {status === 'error' && <ErrorState message="Could not load blog posts." onRetry={load} />}

      {status === 'ready' && (
        <>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
            <button type="button" className="btn btn-primary" onClick={() => setShowCreate(true)}>
              + New Post
            </button>
          </div>

          {posts.length === 0 && (
            <div className="state-msg">No blog posts yet — create the first one to show it on the marketing site.</div>
          )}

          <div className="template-list">
            {posts.map((post) => (
              <div className="panel" key={post.id}>
                <div className="panel-head">
                  <div>
                    <div className="panel-title">{post.title}</div>
                    <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 4 }}>
                      {formatDate(post.publishedAt)} · {post.readTime} · /blog/{post.slug}
                    </div>
                  </div>
                  <div className="panel-actions">
                    <span className="badge badge-info mono">{post.category}</span>
                    <span className={`badge ${post.isPublished ? 'badge-active' : 'badge-idle'}`}>
                      {post.isPublished ? 'Published' : 'Draft'}
                    </span>
                    <button type="button" className="btn" onClick={() => setEditPostId(post.id)}>✏️</button>
                    {confirmDeleteId === post.id ? (
                      <>
                        <button
                          type="button"
                          className="btn btn-danger"
                          disabled={deletingId === post.id}
                          onClick={() => handleDelete(post.id)}
                        >
                          {deletingId === post.id ? '…' : 'Confirm'}
                        </button>
                        <button type="button" className="btn" onClick={() => setConfirmDeleteId(null)}>Cancel</button>
                      </>
                    ) : (
                      <button type="button" className="btn btn-danger" onClick={() => setConfirmDeleteId(post.id)}>🗑️</button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {(showCreate || editPostId !== null) && (
        <BlogFormModal
          postId={editPostId}
          onClose={() => {
            setShowCreate(false);
            setEditPostId(null);
          }}
          onSaved={load}
        />
      )}
    </Layout>
  );
}