import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BlogCard from '../components/BlogCard';
import { fetchBlogPostBySlug, fetchBlogPosts } from '../services/api';
import useScrollReveal from '../hooks/useScrollReveal';

const categoryColors = {
  Research: 'from-[#5C1F2E] to-[#C9350D]',
  Habits: 'from-gold to-ember',
  Wellness: 'from-[#1F5443] to-[#3E8368]',
  Product: 'from-[#241226] to-[#5C1F2E]',
};

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

export default function BlogPost() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [related, setRelated] = useState([]);
  const [status, setStatus] = useState('loading');
  useScrollReveal([slug, status]);

  useEffect(() => {
    let mounted = true;
    setStatus('loading');
    setPost(null);

    fetchBlogPostBySlug(slug)
      .then((data) => {
        if (!mounted) return;
        setPost(data);
        setStatus('ready');
      })
      .catch(() => {
        if (mounted) setStatus('not-found');
      });

    fetchBlogPosts()
      .then((posts) => {
        if (!mounted) return;
        setRelated(posts.filter((p) => p.slug !== slug).slice(0, 3));
      })
      .catch(() => {
        // Related posts are a nice-to-have — fail silently.
      });

    return () => {
      mounted = false;
    };
  }, [slug]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-paper flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center px-6 py-32 text-center">
          <p className="text-ink-soft">Loading article…</p>
        </div>
        <Footer />
      </div>
    );
  }

  if (status === 'not-found' || !post) {
    return (
      <div className="min-h-screen bg-paper flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center px-6 py-32 text-center">
          <h1 className="font-display font-bold text-[1.8rem] mb-3">Post not found</h1>
          <p className="text-ink-soft mb-6">The article you're looking for doesn't exist or may have moved.</p>
          <Link to="/blog" className="inline-flex items-center rounded-full bg-ink text-paper font-semibold text-[14.5px] px-6 py-3">
            Back to blog
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const gradient = categoryColors[post.category] || 'from-gold to-ember';

  return (
    <div className="min-h-screen bg-paper">
      <Navbar />

      <article className="pt-28 sm:pt-36">
        <div className="max-w-[760px] mx-auto px-5 sm:px-8 mb-8">
          <Link to="/blog" className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-ink-soft hover:text-ink transition-colors mb-6">
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M11 18l-6-6 6-6" />
            </svg>
            Back to blog
          </Link>

          <span className={`font-mono text-[11px] uppercase tracking-[0.06em] text-white bg-gradient-to-br ${gradient} px-2.5 py-1 rounded-full inline-block mb-5`}>
            {post.category}
          </span>

          <h1 className="font-display font-bold text-[1.8rem] sm:text-[2.6rem] leading-[1.12] mb-5">
            {post.title}
          </h1>

          <div className="flex items-center gap-3 pb-8 border-b border-ink/10">
            <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${gradient} shrink-0`} />
            <div>
              <b className="block text-[14px] font-semibold">{post.author}</b>
              <span className="block text-[12.5px] text-ink-faint">{post.authorRole}</span>
            </div>
            <span className="ml-auto font-mono text-[12px] text-ink-faint uppercase tracking-[0.05em] text-right">
              {formatDate(post.date)}
              <br />
              {post.readTime}
            </span>
          </div>
        </div>

        <div className="max-w-[1220px]  mx-auto sm:px-8 mb-12">
          <img
            src={post.image}
            alt=""
            className="w-full h-48 sm:h-120 object-cover sm:rounded-[32px]"
          />
        </div>

        <div
          className="max-w-[760px] mx-auto px-5 sm:px-8 blog-prose pb-20"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />
      </article>

      {related.length > 0 && (
        <section className="pb-24">
          <div className="max-w-[1220px] mx-auto px-5 sm:px-8">
            <h2 className="font-display font-bold text-[1.5rem] mb-8">More from the journal</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {related.map((p) => (
                <BlogCard key={p.slug} post={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
}