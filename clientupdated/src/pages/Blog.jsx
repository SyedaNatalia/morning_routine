import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BlogCard from '../components/BlogCard';
import { fetchBlogPosts } from '../services/api';
import useScrollReveal from '../hooks/useScrollReveal';

export default function Blog() {
  const [posts, setPosts] = useState([]);
  const [status, setStatus] = useState('loading');
  useScrollReveal([status]);

  useEffect(() => {
    let mounted = true;
    fetchBlogPosts()
      .then((data) => {
        if (!mounted) return;
        setPosts(data);
        setStatus('ready');
      })
      .catch(() => {
        if (mounted) setStatus('error');
      });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-paper">
      <Navbar />

      <section className="pt-32 pb-14 sm:pt-40 sm:pb-16">
        <div className="max-w-[1220px] mx-auto px-5 sm:px-8">
          <span className="font-mono text-[11.5px] tracking-[0.08em] uppercase text-ember font-semibold">Journal</span>
          <h1 className="font-display font-bold text-[2.2rem] sm:text-[3rem] leading-[1.08] mt-3 max-w-[640px]">
            Ideas on habits, mornings, and building a routine that actually sticks.
          </h1>
          <p className="text-[15.5px] text-ink-soft leading-relaxed max-w-[520px] mt-5">
            Research-backed articles from the Morning Routine Builder team on the science and design of a better first hour.
          </p>
        </div>
      </section>

      <section className="pb-24">
        <div className="max-w-[1220px] mx-auto px-5 sm:px-8">
          {status === 'loading' && <p className="text-ink-soft">Loading articles…</p>}
          {status === 'error' && <p className="text-ink-soft">Could not load articles right now. Please try again later.</p>}
          {status === 'ready' && posts.length === 0 && (
            <p className="text-ink-soft">No articles published yet — check back soon.</p>
          )}
          {status === 'ready' && posts.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map((post) => (
                <BlogCard key={post.slug} post={post} />
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
